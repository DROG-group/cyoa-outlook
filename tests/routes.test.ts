import type { AddressInfo } from "node:net";
import express from "express";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { actionRouter } from "../src/routes/action.js";
import { startRouter } from "../src/routes/start.js";

// Only the validation paths, which return before any database call.
let server: ReturnType<express.Express["listen"]>;
let base = "";

beforeAll(async () => {
  const app = express();
  app.use(express.json());
  app.use("/api", actionRouter);
  app.use("/api", startRouter);
  await new Promise<void>((done) => {
    server = app.listen(0, () => done());
  });
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => new Promise<void>((done) => server.close(() => done())));

const post = (path: string, body?: string, type = "application/json") =>
  fetch(base + path, { method: "POST", headers: body ? { "content-type": type } : {}, body });

describe("routes reject incomplete requests with 400", () => {
  it("POST /api/action with an empty JSON body", async () => {
    expect((await post("/api/action", "{}")).status).toBe(400);
  });

  it("POST /api/action with no body at all", async () => {
    expect((await post("/api/action")).status).toBe(400);
  });

  it("POST /api/start with an empty JSON body", async () => {
    expect((await post("/api/start", "{}")).status).toBe(400);
  });

  it("POST /api/start with a non-JSON body", async () => {
    expect((await post("/api/start", "email=a@b.c", "application/x-www-form-urlencoded")).status).toBe(400);
  });
});
