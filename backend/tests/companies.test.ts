import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";
import { Company } from "../src/db/models/Company";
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
    expect(company1).toMatchObject({ name: "Acme Corp", callCount: 12 });
    expect(company1.lastCallAt).toBe("2025-02-24T11:30:00.000Z");
  });
});

describe("POST /api/companies", () => {
  const visitorA = demoAuthHeader("user-demo-companies-a");
  const visitorB = demoAuthHeader("user-demo-companies-b");
  const create = (name: unknown, auth = visitorA) =>
    request(app).post("/api/companies").set(auth).send({ name });

  it("adds a company that only its owner can see", async () => {
    const created = await create("  Gamma Holdings ");
    expect(created.status).toBe(201);
    expect(created.body.name).toBe("Gamma Holdings");

    const path = `/api/companies/${created.body.id}`;
    expect((await request(app).get(path).set(visitorA)).status).toBe(200);
    for (const suffix of ["", "/timeline", "/calls", "/jobs"]) {
      expect((await request(app).get(path + suffix).set(visitorB)).status).toBe(404);
    }
    const listB = await request(app).get("/api/companies").set(visitorB);
    expect(listB.body.map((c: { id: string }) => c.id)).not.toContain(created.body.id);
  });

  it("marks what demo visitors add for removal after a day", async () => {
    const { body } = await create("Short Lived Ltd");
    const stored = await Company.findOne({ publicId: body.id }).lean();
    const hoursLeft = (stored!.expiresAt!.getTime() - Date.now()) / 3_600_000;
    expect(hoursLeft).toBeGreaterThan(23);
    expect(hoursLeft).toBeLessThanOrEqual(24);
    expect((await Company.findOne({ publicId: "company-1" }).lean())!.expiresAt).toBeUndefined();
  });

  it("rejects a name that is already in the list, ignoring case", async () => {
    expect((await create("acme corp")).status).toBe(409);
  });

  it("rejects a missing, blank or very long name", async () => {
    for (const name of [undefined, "   ", "x".repeat(81)]) {
      expect((await create(name)).status).toBe(400);
    }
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
