import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";
import { demoAuthHeader, waitForJob } from "./helpers";

const AUTH = demoAuthHeader();

describe("GET /api/companies/:id/timeline", () => {
  it("returns 200 and items including calls", async () => {
    const res = await request(app)
      .get("/api/companies/company-1/timeline")
      .set(AUTH);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    const callItems = res.body.filter((item: { type: string }) => item.type === "call");
    expect(callItems.length).toBeGreaterThanOrEqual(1);
    expect(callItems[0]).toHaveProperty("id");
    expect(callItems[0]).toHaveProperty("companyId", "company-1");
    expect(callItems[0]).toHaveProperty("type", "call");
    expect(callItems[0]).toHaveProperty("occurredAt");
    expect(callItems[0]).toHaveProperty("title");
    expect(callItems[0].title).toMatch(/\b(call with|call to)\b/);
    expect(callItems[0]).toHaveProperty("meta");
    expect(callItems[0].meta).toHaveProperty("durationSec");
    expect(callItems[0].meta).toHaveProperty("status");
  });

  it("returns 404 for unknown company", async () => {
    const res = await request(app)
      .get("/api/companies/nonexistent/timeline")
      .set(AUTH);
    expect(res.status).toBe(404);
  });

  it("returns 401 without auth", async () => {
    const res = await request(app).get("/api/companies/company-1/timeline");
    expect(res.status).toBe(401);
  });

  it("returns call items with subtitle (status and duration)", async () => {
    const res = await request(app)
      .get("/api/companies/company-1/timeline")
      .set(AUTH);
    expect(res.status).toBe(200);
    const callItems = res.body.filter((item: { type: string }) => item.type === "call");
    expect(callItems.length).toBeGreaterThanOrEqual(1);
    expect(callItems[0]).toHaveProperty("subtitle");
    expect(callItems[0].subtitle).toMatch(/\d+m?\s*\d*s?|\d+s/);
  });
});

describe("Timeline after analyze_call completes", () => {
  it(
    "timeline includes at least one call_analysis item after job completes",
    async () => {
      const createRes = await request(app)
        .post("/api/analyze_call")
        .set(AUTH)
        .send({ companyId: "company-1", callIds: ["call-1"] });
      expect(createRes.status).toBe(202);
      const jobId = createRes.body.jobId;

      await waitForJob(jobId);

      const timelineRes = await request(app)
        .get("/api/companies/company-1/timeline")
        .set(AUTH);
      expect(timelineRes.status).toBe(200);
      const analysisItems = timelineRes.body.filter(
        (item: { type: string }) => item.type === "call_analysis"
      );
      expect(analysisItems.length).toBeGreaterThanOrEqual(1);
      expect(analysisItems[0]).toHaveProperty("title", "Call analysis completed");
      expect(analysisItems[0]).toHaveProperty("subtitle");
      expect(analysisItems[0]).toHaveProperty("ref");
      expect(analysisItems[0].ref).toHaveProperty("kind", "call");
      expect(analysisItems[0].ref).toHaveProperty("id");
    },
    { timeout: 15000 }
  );
});

describe("notes, tasks, emails and messages", () => {
  const visitorA = demoAuthHeader("user-demo-timeline-a");
  const visitorB = demoAuthHeader("user-demo-timeline-b");
  const path = "/api/companies/company-1/timeline";
  type Item = { id: string; type: string; title: string; done?: boolean };
  const timeline = async (auth: { Authorization: string }): Promise<Item[]> =>
    (await request(app).get(path).set(auth)).body;

  it("returns the stored sample items of that company, newest first", async () => {
    const res = await request(app).get(path).set(visitorA);
    const titles = res.body.map((item: Item) => item.title);
    expect(titles).toContain("Initial assessment completed");
    expect(titles).not.toContain("Board meeting follow-up");
    const dates = res.body.map((item: { occurredAt: string }) => item.occurredAt);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("adds an item that only its author can see", async () => {
    const created = await request(app)
      .post(path)
      .set(visitorA)
      .send({ type: "note", title: "Called the bank", details: "Waiting for an answer" });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ type: "note", subtitle: "Waiting for an answer" });

    expect((await timeline(visitorA))[0].id).toBe(created.body.id);
    expect((await timeline(visitorB)).map((i) => i.id)).not.toContain(created.body.id);
  });

  it("rejects an unknown type, a blank title, a bad date and a due date on a note", async () => {
    for (const body of [
      { type: "call", title: "x" },
      { type: "note", title: " " },
      { type: "task", title: "x", due: "2025-02-31" },
      { type: "note", title: "x", due: "2025-03-01" },
    ]) {
      expect((await request(app).post(path).set(visitorA).send(body)).status).toBe(400);
    }
  });

  it("ticks a sample task off for one visitor only, and can undo it", async () => {
    const setDone = (done: unknown) =>
      request(app).patch(`${path}/ti-2`).set(visitorA).send({ done });
    const isDone = async (auth: { Authorization: string }) =>
      (await timeline(auth)).find((i) => i.id === "ti-2")!.done;

    expect((await setDone(true)).body.done).toBe(true);
    expect(await isDone(visitorA)).toBe(true);
    expect(await isDone(visitorB)).toBe(false);

    await setDone(false);
    expect(await isDone(visitorA)).toBe(false);
    expect((await setDone("yes")).status).toBe(400);
  });

  it("cannot tick off a note or another visitor's task", async () => {
    const task = await request(app)
      .post(path)
      .set(visitorA)
      .send({ type: "task", title: "Private task", due: "2025-03-01" });
    for (const [id, auth] of [["ti-1", visitorA], [task.body.id, visitorB]] as const) {
      const res = await request(app).patch(`${path}/${id}`).set(auth).send({ done: true });
      expect(res.status).toBe(404);
    }
  });
});
