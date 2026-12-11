import { describe, it, expect } from "vitest";
import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../src/app";
import { DEMO_USER } from "../src/services/authService";

describe("POST /api/auth/login", () => {
  it("returns a token that opens protected routes", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: DEMO_USER.email.toUpperCase(), password: DEMO_USER.password });
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(DEMO_USER.email);

    const companies = await request(app)
      .get("/api/companies")
      .set({ Authorization: `Bearer ${res.body.token}` });
    expect(companies.status).toBe(200);
  });

  it("gives the same answer for a wrong password and an unknown email", async () => {
    const wrongPassword = await request(app)
      .post("/api/auth/login")
      .send({ email: DEMO_USER.email, password: "nope" });
    const unknownEmail = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@example.com", password: "nope" });
    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });

  it("returns 400 when the password is missing", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: DEMO_USER.email });
    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/demo", () => {
  it("signs in without credentials and gives every visitor their own id", async () => {
    const first = await request(app).post("/api/auth/demo");
    const second = await request(app).post("/api/auth/demo");
    expect(first.status).toBe(200);
    expect(first.body.user.email).toBe(DEMO_USER.email);
    expect(first.body.user.id).not.toBe(second.body.user.id);
  });
});

describe("protected routes", () => {
  const getCompanies = (token: string) =>
    request(app).get("/api/companies").set({ Authorization: `Bearer ${token}` });

  it("rejects a request without a token", async () => {
    expect((await request(app).get("/api/companies")).status).toBe(401);
  });

  it("rejects a token signed with another secret", async () => {
    const forged = jwt.sign({}, "another-secret", { subject: DEMO_USER.publicId });
    expect((await getCompanies(forged)).status).toBe(401);
  });

  it("rejects the old hard-coded token", async () => {
    expect((await getCompanies("bearer-fake-token")).status).toBe(401);
  });
});
