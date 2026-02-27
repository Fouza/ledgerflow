import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";

const AUTH = { Authorization: "Bearer bearer-fake-token" };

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

      for (let i = 0; i < 25; i++) {
        await new Promise((r) => setTimeout(r, 400));
        const jobRes = await request(app).get(`/api/jobs/${jobId}`).set(AUTH);
        if (jobRes.body.status === "completed") break;
        if (jobRes.body.status === "failed") {
          throw new Error(`Job failed: ${jobRes.body.error}`);
        }
      }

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
