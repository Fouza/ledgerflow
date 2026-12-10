import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";
import { demoAuthHeader, waitForJob } from "./helpers";

const AUTH = demoAuthHeader();

describe("POST /api/analyze_call", () => {
  it(
    "returns 202 and jobId with valid companyId and callIds",
    async () => {
      const res = await request(app)
        .post("/api/analyze_call")
        .set(AUTH)
        .send({ companyId: "company-1", callIds: ["call-1"] });
      expect(res.status).toBe(202);
      expect(res.body).toHaveProperty("jobId");
      expect(res.body.jobId).toMatch(/^job-[a-f0-9]+$/);
      expect(res.body).toHaveProperty("companyId", "company-1");
      expect(res.body).toHaveProperty("callIds");
      expect(res.body.callIds).toEqual(["call-1"]);
      expect(res.body).toHaveProperty("sections");
    },
    { timeout: 10000 }
  );

  it("invalid companyId returns 400", async () => {
    const res = await request(app)
      .post("/api/analyze_call")
      .set(AUTH)
      .send({ companyId: "nonexistent", callIds: ["call-1"] });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Company not found");
  });

  it("invalid callIds returns 400", async () => {
    const res = await request(app)
      .post("/api/analyze_call")
      .set(AUTH)
      .send({ companyId: "company-1", callIds: ["call-999"] });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
    expect(res.body.error).toContain("not found");
    expect(res.body).toHaveProperty("callIds", ["call-999"]);
  });

  it("returns 202 and jobId with multiple callIds (batch)", async () => {
    const res = await request(app)
      .post("/api/analyze_call")
      .set(AUTH)
      .send({ companyId: "company-1", callIds: ["call-1", "call-4"] });
    expect(res.status).toBe(202);
    expect(res.body).toHaveProperty("jobId");
    expect(res.body.jobId).toMatch(/^job-[a-f0-9]+$/);
    expect(res.body).toHaveProperty("companyId", "company-1");
    expect(res.body.callIds).toEqual(["call-1", "call-4"]);
    expect(res.body).toHaveProperty("sections");
  });
});

describe("GET /api/jobs/:jobId", () => {
  it("returns job with status", async () => {
    const createRes = await request(app)
      .post("/api/analyze_call")
      .set(AUTH)
      .send({ companyId: "company-1", callIds: ["call-1"] });
    expect(createRes.status).toBe(202);
    const jobId = createRes.body.jobId;

    const res = await request(app).get(`/api/jobs/${jobId}`).set(AUTH);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("id", jobId);
    expect(res.body).toHaveProperty("status");
    expect(["queued", "processing", "completed", "failed"]).toContain(
      res.body.status
    );
    expect(res.body).toHaveProperty("progress");
  });
});

describe("POST /api/companies/:id/calls/analyze-day", () => {
  it("returns 202 when there are recorded calls on that date", async () => {
    const res = await request(app)
      .post("/api/companies/company-1/calls/analyze-day")
      .set(AUTH)
      .send({ date: "2025-02-24" });
    expect(res.status).toBe(202);
    expect(res.body).toHaveProperty("jobId");
    expect(res.body).toHaveProperty("callIds");
    expect(res.body).toHaveProperty("sections");
    expect(Array.isArray(res.body.callIds)).toBe(true);
    expect(res.body.callIds.length).toBeGreaterThanOrEqual(1);
  });

  it("returns 202 and job with date", async () => {
    const res = await request(app)
      .post("/api/companies/company-1/calls/analyze-day")
      .set(AUTH)
      .send({ date: "2025-02-24" });
    expect(res.status).toBe(202);
    expect(res.body).toHaveProperty("jobId");
    expect(res.body.jobId).toMatch(/^job-[a-f0-9]+$/);
    expect(res.body).toHaveProperty("companyId", "company-1");
    expect(res.body).toHaveProperty("callIds");
    expect(Array.isArray(res.body.callIds)).toBe(true);
    expect(res.body.callIds.length).toBeGreaterThanOrEqual(1);
    expect(res.body).toHaveProperty("sections");
    expect(res.body).toHaveProperty("date", "2025-02-24");
  });

  it("accepts optional sections", async () => {
    const res = await request(app)
      .post("/api/companies/company-1/calls/analyze-day")
      .set(AUTH)
      .send({ date: "2025-02-24", sections: ["Summary", "Risks"] });
    expect(res.status).toBe(202);
    expect(res.body.sections).toEqual(["Summary", "Risks"]);
  });

  it("returns 400 when no calls with recording on date", async () => {
    const res = await request(app)
      .post("/api/companies/company-1/calls/analyze-day")
      .set(AUTH)
      .send({ date: "2020-01-01" });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "No calls with recording on this day");
    expect(res.body).toHaveProperty("date", "2020-01-01");
  });

  it("returns 400 for invalid date format", async () => {
    const res = await request(app)
      .post("/api/companies/company-1/calls/analyze-day")
      .set(AUTH)
      .send({ date: "24-02-2025" });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Invalid body");
  });

  it("returns 404 for unknown company", async () => {
    const res = await request(app)
      .post("/api/companies/nonexistent/calls/analyze-day")
      .set(AUTH)
      .send({ date: "2025-02-24" });
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error", "Company not found");
  });
});

describe("Call analysis end-to-end", () => {
  it(
    "after job completes, GET /api/companies/company-1/calls shows analysis.sections with HTML",
    async () => {
      const createRes = await request(app)
        .post("/api/analyze_call")
        .set(AUTH)
        .send({ companyId: "company-1", callIds: ["call-1"] });
      expect(createRes.status).toBe(202);
      const jobId = createRes.body.jobId;

      await waitForJob(jobId);

      const callsRes = await request(app)
        .get("/api/companies/company-1/calls")
        .set(AUTH);
      expect(callsRes.status).toBe(200);
      const calls = callsRes.body;
      expect(Array.isArray(calls)).toBe(true);
      const call1 = calls.find((c: { id: string }) => c.id === "call-1");
      expect(call1).toBeDefined();
      expect(call1).toHaveProperty("analysis");
      expect(call1.analysis).toHaveProperty("sections");
      expect(call1.analysis.sections).toHaveProperty("Summary");
      expect(call1.analysis.sections.Summary).toContain("<");
    },
    { timeout: 15000 }
  );

  it(
    "completion adds timeline call_analysis items for multiple calls",
    async () => {
      const createRes = await request(app)
        .post("/api/companies/company-1/calls/analyze-day")
        .set(AUTH)
        .send({ date: "2025-02-24" });
      expect(createRes.status).toBe(202);
      const jobId = createRes.body.jobId;
      const callIds: string[] = createRes.body.callIds;
      expect(callIds.length).toBeGreaterThanOrEqual(1);

      await waitForJob(jobId);

      const timelineRes = await request(app)
        .get("/api/companies/company-1/timeline")
        .set(AUTH);
      expect(timelineRes.status).toBe(200);
      const analysisItems = timelineRes.body.filter(
        (item: { type: string }) => item.type === "call_analysis"
      );
      const analysisCallIds = new Set(
        analysisItems
          .filter((a: { ref?: { id: string } }) => a.ref?.id)
          .map((a: { ref: { id: string } }) => a.ref.id)
      );
      for (const callId of callIds) {
        expect(analysisCallIds.has(callId)).toBe(true);
      }
      expect(analysisItems.length).toBeGreaterThanOrEqual(callIds.length);
    },
    { timeout: 25000 }
  );

  it("keeps earlier sections when a call is analysed again with new ones", async () => {
    for (const section of ["Summary", "Risks"]) {
      const res = await request(app)
        .post("/api/analyze_call")
        .set(AUTH)
        .send({ companyId: "company-1", callIds: ["call-16"], sections: [section] });
      expect(res.status).toBe(202);
      await waitForJob(res.body.jobId);
    }

    const calls = await request(app).get("/api/companies/company-1/calls").set(AUTH);
    const call = calls.body.find((c: { id: string }) => c.id === "call-16");
    expect(Object.keys(call.analysis.sections).sort()).toEqual(["Risks", "Summary"]);
  });

  it("rejects a call that belongs to another company", async () => {
    const res = await request(app)
      .post("/api/analyze_call")
      .set(AUTH)
      .send({ companyId: "company-1", callIds: ["call-18"] });
    expect(res.status).toBe(400);
  });

  it("rejects an unknown section", async () => {
    const res = await request(app)
      .post("/api/analyze_call")
      .set(AUTH)
      .send({ companyId: "company-1", callIds: ["call-1"], sections: ["Horoscope"] });
    expect(res.status).toBe(400);
  });
});
