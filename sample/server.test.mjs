import assert from "node:assert/strict";
import test from "node:test";
import { once } from "node:events";
import { request } from "node:http";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { createDemoApp } from "./server.mjs";
import { runDemo } from "./client.mjs";

test("synthetic MCP contract over real loopback HTTP", async t => {
  const listener = createDemoApp().listen(0, "127.0.0.1");
  await once(listener, "listening");
  const base = `http://127.0.0.1:${listener.address().port}`;
  const client = new Client({ name: "guide-tests", version: "0.1.0" });
  t.after(async () => {
    await client.close();
    await new Promise((resolve, reject) => {
      listener.close(error => error ? reject(error) : resolve());
      listener.closeAllConnections();
    });
  });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp`)));

  await t.test("health explicitly declares the unauthenticated demo boundary", async () => {
    assert.deepEqual(await (await fetch(`${base}/health`)).json(),
      { status: "local-demo", authentication: "none" });
  });
  await t.test("discovers two read tools and one bounded write with schemas", async () => {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map(tool => tool.name).sort(),
      ["get_deployment", "list_deployments", "request_review"]);
    for (const tool of tools) {
      assert.equal(tool.inputSchema.type, "object");
      assert.equal(tool.outputSchema.type, "object");
    }
    assert.equal(tools.find(tool => tool.name === "request_review").annotations.readOnlyHint, false);
  });
  await t.test("lists only the synthetic actor's fixture", async () => {
    const value = await client.callTool({ name: "list_deployments", arguments: {} });
    assert.deepEqual(value.structuredContent, {
      deployments: [{ deploymentId: "demo-001", status: "planned", gate: "not-run" }]
    });
  });
  await t.test("reads the complete allowed plan and preserves unrun gates", async () => {
    const value = await client.callTool({
      name: "get_deployment", arguments: { deploymentId: "demo-001" }
    });
    assert.deepEqual(value.structuredContent, {
      deployment: { deploymentId: "demo-001", status: "planned", gate: "not-run" }
    });
  });
  await t.test("denies inaccessible and missing IDs without distinguishing existence", async () => {
    for (const deploymentId of ["demo-002", "demo-999"]) {
      const value = await client.callTool({ name: "get_deployment", arguments: { deploymentId } });
      assert.equal(value.isError, true);
      assert.equal(value.content[0].text, "NOT_FOUND: no accessible deployment");
    }
  });
  await t.test("rejects malformed identifiers and empty review reasons", async () => {
    for (const [name, args] of [
      ["get_deployment", { deploymentId: "../private" }],
      ["request_review", { deploymentId: "demo-001", reason: " ", idempotencyKey: "test-key-1" }]
    ]) {
      assert.equal((await client.callTool({ name, arguments: args })).isError, true);
    }
  });
  const args = { deploymentId: "demo-001", reason: "Review before any deployment", idempotencyKey: "test-key-2" };
  await t.test("replays the same write once without duplicate review IDs", async () => {
    const first = await client.callTool({ name: "request_review", arguments: args });
    const retry = await client.callTool({ name: "request_review", arguments: args });
    assert.equal(first.isError, undefined);
    assert.equal(first.structuredContent.review.status, "awaiting-human-review");
    assert.deepEqual(retry.structuredContent, first.structuredContent);
  });
  await t.test("rejects reusing a write key for changed arguments", async () => {
    const value = await client.callTool({
      name: "request_review", arguments: { ...args, reason: "Changed reason" }
    });
    assert.equal(value.isError, true);
    assert.match(value.content[0].text, /^IDEMPOTENCY_CONFLICT:/);
  });
  await t.test("cannot write a review for another synthetic tenant", async () => {
    const value = await client.callTool({
      name: "request_review", arguments: { ...args, deploymentId: "demo-002" }
    });
    assert.equal(value.isError, true);
    assert.match(value.content[0].text, /^NOT_FOUND:/);
  });
  await t.test("has no infrastructure-execution capability", async () => {
    const value = await client.callTool({ name: "deploy", arguments: {} });
    assert.equal(value.isError, true);
  });
  await t.test("rejects browser origins, forged Host and oversized JSON", async () => {
    assert.equal((await fetch(`${base}/health`, {
      headers: { Origin: "https://example.com" }
    })).status, 403);
    const forgedHostStatus = await new Promise((resolve, reject) => {
      const req = request(`${base}/health`, { headers: { Host: "attacker.example" } }, res => {
        res.resume();
        resolve(res.statusCode);
      });
      req.on("error", reject);
      req.end();
    });
    assert.equal(forgedHostStatus, 403);
    assert.equal((await fetch(`${base}/mcp`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value: "x".repeat(17000) })
    })).status, 413);
  });
  await t.test("does not offer an unimplemented SSE or delete route", async () => {
    for (const method of ["GET", "DELETE"]) {
      assert.equal((await fetch(`${base}/mcp`, { method })).status, 405);
    }
  });
  await t.test("walkthrough client reads by default and creates a review only when requested", async () => {
    const url = new URL(`${base}/mcp`);
    const read = await runDemo({ url });
    assert.deepEqual(read.tools.sort(), ["get_deployment", "list_deployments", "request_review"]);
    assert.deepEqual(read.list_deployments, {
      deployments: [{ deploymentId: "demo-001", status: "planned", gate: "not-run" }]
    });
    assert.deepEqual(read.get_deployment, {
      deployment: { deploymentId: "demo-001", status: "planned", gate: "not-run" }
    });
    assert.equal(Object.hasOwn(read, "request_review"), false);
    const write = await runDemo({ url, requestReview: true });
    assert.equal(write.request_review.review.status, "awaiting-human-review");
    const replay = await runDemo({ url, requestReview: true });
    assert.deepEqual(replay.request_review, write.request_review);
  });
});
