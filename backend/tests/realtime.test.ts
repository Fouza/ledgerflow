import http from "http";
import type { AddressInfo } from "net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { io, type Socket } from "socket.io-client";
import app from "../src/app";
import { setupSocket } from "../src/realtime/socket";
import { setSocketServer } from "../src/realtime/socketServer";
import { demoAuthHeader } from "./helpers";

let server: http.Server;
let url: string;
const sockets: Socket[] = [];

function connect(token: string): Socket {
  const socket = io(url, { auth: { token }, reconnection: false });
  sockets.push(socket);
  return socket;
}

beforeAll(async () => {
  server = http.createServer(app);
  setSocketServer(setupSocket(server));
  await new Promise<void>((resolve) => server.listen(0, resolve));
  url = `http://localhost:${(server.address() as AddressInfo).port}`;
});

afterAll(() => {
  sockets.forEach((socket) => socket.disconnect());
  server.close();
});

describe("realtime events", () => {
  it("sends progress, then the result, to the user who started the job", async () => {
    const auth = demoAuthHeader();
    const socket = connect(auth.Authorization.replace("Bearer ", ""));
    await new Promise<void>((resolve) => socket.on("connect", () => resolve()));

    const progress: number[] = [];
    socket.on("CALL_ANALYSIS_JOB_UPDATED", (event) => progress.push(event.progress));
    const ready = new Promise<{ jobId: string }>((resolve) =>
      socket.on("CALL_ANALYSIS_READY", resolve)
    );

    const res = await request(app)
      .post("/api/analyze_call")
      .set(auth)
      .send({ companyId: "company-1", callIds: ["call-1"] });

    expect((await ready).jobId).toBe(res.body.jobId);
    expect(progress.at(-1)).toBe(100);
    expect(progress).toEqual([...progress].sort((a, b) => a - b));
  });

  it("refuses a socket without a valid token", async () => {
    const socket = connect("bearer-fake-token");
    const error = await new Promise<Error>((resolve) =>
      socket.on("connect_error", resolve)
    );
    expect(error.message).toBe("Unauthorized");
  });
});
