import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";
import { demoAuthHeader } from "./helpers";

const AUTH_HEADER = demoAuthHeader();

describe("GET /api/companies", () => {
  it("returns 200 and seeded companies", async () => {
    const res = await request(app).get("/api/companies").set(AUTH_HEADER);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(2);
    const ids = res.body.map((c: { id: string }) => c.id);
    expect(ids).toContain("company-1");
    expect(ids).toContain("company-2");
    const company1 = res.body.find((c: { id: string }) => c.id === "company-1");
    expect(company1).toHaveProperty("name", "Acme Corp");
  });
});
describe("GET /api/companies/company-1/calls", () => {
  it("returns 200 and calls for company-1", async () => {
    const res = await request(app)
      .get("/api/companies/company-1/calls")
      .set(AUTH_HEADER);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
    res.body.forEach((call: { companyId: string }) => {
      expect(call.companyId).toBe("company-1");
    });
    expect(res.body[0]).toHaveProperty("id");
    expect(res.body[0]).toHaveProperty("direction");
    expect(res.body[0]).toHaveProperty("occurredAt");
  });
});
