import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import express from "express";
import { z } from "zod";
import { createApp } from "../src/create-app.js";
import { parseEnv } from "../src/config/env.js";
import { getPoolConfig } from "../src/lib/prisma.js";
import { sendSuccess } from "../src/lib/response.js";
import { errorHandler } from "../src/middleware/error-handler.js";
import { validate } from "../src/middleware/validate.js";

const env = parseEnv({
  NODE_ENV: "test",
  DATABASE_URL: "postgresql://user@localhost/unused_test",
  CORS_ORIGINS: "http://localhost:3000, https://example.com/",
});
const workingDatabase = { $queryRaw: async () => [1] };
const brokenDatabase = {
  $queryRaw: async () => {
    throw new Error("secret connection details");
  },
};

const servers = [];
async function start(app) {
  const server = app.listen(0);
  servers.push(server);
  await new Promise((resolve) => server.once("listening", resolve));
  return `http://localhost:${server.address().port}`;
}

let api;
let sample;
before(async () => {
  api = await start(createApp({ env, prisma: workingDatabase }));

  // The API has no routes with input yet, so the middleware is tested on its own.
  const app = express();
  app.use(express.json());
  app.post("/items/:id", validate({ body: z.object({ name: z.string().min(1) }), params: z.object({ id: z.coerce.number() }) }), (req, res) =>
    sendSuccess(res, req.valid, 201),
  );
  app.get("/bug", async () => {
    throw new Error("secret internal details");
  });
  app.get("/duplicate", () => {
    throw Object.assign(new Error("Unique constraint"), { code: "P2002" });
  });
  app.use(errorHandler);
  sample = await start(app);
});
after(() => servers.forEach((server) => server.close()));

function post(url, body) {
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body });
}

test("health reports a working database", async () => {
  const res = await fetch(`${api}/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { success: true, data: { status: "ok", database: "connected" } });
});

test("health answers 503 without leaking details when the database is down", async (t) => {
  t.mock.method(console, "error", () => {});
  const url = await start(createApp({ env, prisma: brokenDatabase }));
  const res = await fetch(`${url}/health`);
  const text = await res.text();
  assert.equal(res.status, 503);
  assert.equal(JSON.parse(text).error.code, "DATABASE_UNAVAILABLE");
  assert.doesNotMatch(text, /secret/);
});

test("unknown addresses use the error shape", async () => {
  const res = await fetch(`${api}/nope`);
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), {
    success: false,
    error: { code: "NOT_FOUND", message: "This address does not exist" },
  });
});

test("broken JSON and large bodies are rejected", async () => {
  const broken = await post(`${api}/health`, "{oops");
  assert.equal(broken.status, 400);
  assert.equal((await broken.json()).error.code, "INVALID_JSON");
  const large = await post(`${api}/health`, JSON.stringify({ text: "x".repeat(110_000) }));
  assert.equal(large.status, 413);
});

test("CORS allows only listed websites", async () => {
  const from = (origin) => fetch(`${api}/health`, { headers: { Origin: origin } });
  assert.equal((await from("http://localhost:3000")).headers.get("access-control-allow-origin"), "http://localhost:3000");
  assert.equal((await from("https://example.com")).headers.get("access-control-allow-origin"), "https://example.com");
  assert.equal((await from("https://evil.example")).headers.get("access-control-allow-origin"), null);
});

test("security headers are set", async () => {
  const { headers } = await fetch(`${api}/health`);
  assert.equal(headers.get("x-powered-by"), null);
  assert.equal(headers.get("x-content-type-options"), "nosniff");
  assert.ok(headers.get("content-security-policy"));
});

test("the request limit answers 429", async () => {
  const url = await start(createApp({ env, prisma: workingDatabase, limits: { all: 2 } }));
  await fetch(`${url}/health`);
  await fetch(`${url}/health`);
  const res = await fetch(`${url}/health`);
  assert.equal(res.status, 429);
  assert.equal((await res.json()).error.code, "TOO_MANY_REQUESTS");
});

test("validation passes clean values and lists every problem", async () => {
  const good = await post(`${sample}/items/7`, JSON.stringify({ name: "A", extra: "removed" }));
  assert.equal(good.status, 201);
  assert.deepEqual((await good.json()).data, { body: { name: "A" }, params: { id: 7 } });

  const bad = await post(`${sample}/items/abc`, JSON.stringify({ name: "" }));
  const { error } = await bad.json();
  assert.equal(bad.status, 400);
  assert.deepEqual(error.details.map((detail) => `${detail.in}.${detail.field}`), ["body.name", "params.id"]);
});

test("unknown errors hide their details, known ones are translated", async (t) => {
  t.mock.method(console, "error", () => {});
  const bug = await fetch(`${sample}/bug`);
  assert.equal(bug.status, 500);
  assert.doesNotMatch(await bug.text(), /secret/);
  assert.equal((await fetch(`${sample}/duplicate`)).status, 409);
});

test("missing settings are named without showing values", () => {
  assert.throws(
    () => parseEnv({ DATABASE_URL: "mysql://user:hunter2@host/db" }),
    (error) => /DATABASE_URL/.test(error.message) && /CORS_ORIGINS/.test(error.message) && !/hunter2/.test(error.message),
  );
});

test("Supabase is preferred, and its certificate is checked", () => {
  const supabase = "postgres://user:pw@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require&supa=x";
  const { DATABASE_URL } = parseEnv({ DATABASE_URL: "postgresql://user@localhost/other", SUPABASE_POSTGRES_URL: supabase, CORS_ORIGINS: "http://localhost:3000" });
  assert.equal(DATABASE_URL, supabase);

  const pool = getPoolConfig(supabase);
  assert.doesNotMatch(pool.connectionString, /sslmode/);
  assert.match(pool.ssl.ca, /BEGIN CERTIFICATE/);
  assert.equal(getPoolConfig("postgresql://user@localhost/other").ssl, undefined);
});

test("limits count each visitor of the site apart, but only with the secret", async () => {
  const secret = "s".repeat(32);
  const url = await start(createApp({ env: { ...env, PROXY_SECRET: secret }, prisma: workingDatabase, limits: { all: 1 } }));
  const visit = async (address, proof) =>
    (await fetch(`${url}/health`, { headers: { "x-visitor-address": address, "x-proxy-secret": proof } })).status;

  assert.deepEqual([await visit("203.0.113.1", secret), await visit("203.0.113.1", secret)], [200, 429]);
  assert.equal(await visit("203.0.113.2", secret), 200);
  // Made-up addresses without the secret all count as the same visitor.
  assert.deepEqual([await visit("203.0.113.3", "guess"), await visit("203.0.113.4", "guess")], [200, 429]);
});
