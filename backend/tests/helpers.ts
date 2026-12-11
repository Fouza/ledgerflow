import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../src/app";
import { config } from "../src/config/env";
import { DEMO_USER } from "../src/services/authService";

/** Pass a different `userId` to act as another visitor. */
export function demoAuthHeader(userId: string = DEMO_USER.publicId): { Authorization: string } {
  const token = jwt.sign({ email: DEMO_USER.email }, config.jwtSecret, {
    subject: userId,
    expiresIn: "5m",
  });
  return { Authorization: `Bearer ${token}` };
}

/** Polls a job until it completes. Throws if it fails or takes too long. */
export async function waitForJob(jobId: string): Promise<void> {
  for (let attempt = 0; attempt < 100; attempt++) {
    const res = await request(app).get(`/api/jobs/${jobId}`).set(demoAuthHeader());
    if (res.body.status === "completed") return;
    if (res.body.status === "failed") throw new Error(`Job failed: ${res.body.error}`);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error(`Job ${jobId} did not finish in time`);
}
