import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";
import { demoAuthHeader, waitForJob } from "./helpers";

const visitor = demoAuthHeader("user-demo-overview");
const getOverview = async () => (await request(app).get("/api/overview").set(visitor)).body;

describe("GET /api/overview", () => {
  it("counts the sample data and lists open tasks by due date", async () => {
    const overview = await getOverview();
    expect(overview.totals).toEqual({
      companies: 2,
      calls: 24,
      recordedCalls: 18,
      analysedCalls: 0,
      openTasks: 3,
    });
    expect(overview.openTasks.map((t: { id: string }) => t.id)).toEqual(["ti-2", "ti-6", "ti-8"]);
    expect(overview.recentActivity).toHaveLength(6);
    expect(overview.recentActivity[0]).toHaveProperty("companyName");
  });

  it("follows finished tasks, new companies and finished analyses", async () => {
    await request(app)
      .patch("/api/companies/company-1/timeline/ti-2")
      .set(visitor)
      .send({ done: true });
    await request(app).post("/api/companies").set(visitor).send({ name: "Delta Trust" });
    const job = await request(app)
      .post("/api/analyze_call")
      .set(visitor)
      .send({ companyId: "company-1", callIds: ["call-1"] });
    await waitForJob(job.body.jobId);

    const { totals, recentActivity } = await getOverview();
    expect(totals).toMatchObject({ companies: 3, openTasks: 2, analysedCalls: 1 });
    expect(recentActivity[0].type).toBe("call_analysis");
  });

  it("needs a signed-in user", async () => {
    expect((await request(app).get("/api/overview")).status).toBe(401);
  });
});
