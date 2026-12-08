import express from "express";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

// Synthetic identity only. This is not authentication or a production tenant boundary.
const actor = Object.freeze({ tenant: "demo-a", user: "reviewer-a" });
const fixtures = Object.freeze([
  { tenant: "demo-a", deploymentId: "demo-001", status: "planned", gate: "not-run" },
  { tenant: "demo-b", deploymentId: "demo-002", status: "planned", gate: "not-run" }
]);
const id = z.string().regex(/^demo-[0-9]{3}$/);
const deployment = z.object({
  deploymentId: id,
  status: z.literal("planned"),
  gate: z.literal("not-run")
});
const review = z.object({
  requestId: z.string().uuid(),
  deploymentId: id,
  reason: z.string(),
  status: z.literal("awaiting-human-review")
});

class DemoError extends Error {}

function visibleDeployment(deploymentId) {
  const found = fixtures.find(
    item => item.tenant === actor.tenant && item.deploymentId === deploymentId
  );
  if (!found) throw new DemoError("NOT_FOUND: no accessible deployment");
  return { deploymentId: found.deploymentId, status: found.status, gate: found.gate };
}

function result(data) {
  return { structuredContent: data, content: [{ type: "text", text: JSON.stringify(data) }] };
}

function handle(operation) {
  return async args => {
    try {
      return result(operation(args));
    } catch (error) {
      if (!(error instanceof DemoError)) throw error;
      return { isError: true, content: [{ type: "text", text: error.message }] };
    }
  };
}

function createMcpServer(reviews) {
  const server = new McpServer({ name: "git-ape-synthetic-review", version: "0.1.0" });
  const readOnly = {
    readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false
  };
  server.registerTool("list_deployments", {
    description: "List synthetic deployment plans accessible to this demo actor. Never deploys.",
    inputSchema: {},
    outputSchema: { deployments: z.array(deployment) },
    annotations: readOnly
  }, handle(() => ({
    deployments: fixtures.filter(item => item.tenant === actor.tenant)
      .map(item => visibleDeployment(item.deploymentId))
  })));
  server.registerTool("get_deployment", {
    description: "Read a synthetic deployment plan by ID. Gate not-run is not a pass.",
    inputSchema: { deploymentId: id },
    outputSchema: { deployment },
    annotations: readOnly
  }, handle(({ deploymentId }) => ({ deployment: visibleDeployment(deploymentId) })));
  server.registerTool("request_review", {
    description: "Write an in-memory human-review request for a synthetic plan. No approval or deployment.",
    inputSchema: {
      deploymentId: id,
      reason: z.string().trim().min(1).max(500),
      idempotencyKey: z.string().min(8).max(100)
    },
    outputSchema: { review },
    annotations: {
      readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false
    }
  }, handle(({ deploymentId, reason, idempotencyKey }) => {
    visibleDeployment(deploymentId);
    const key = JSON.stringify([actor.tenant, actor.user, idempotencyKey]);
    const previous = reviews.get(key);
    if (previous) {
      if (previous.deploymentId !== deploymentId || previous.reason !== reason) {
        throw new DemoError("IDEMPOTENCY_CONFLICT: key already used for different arguments");
      }
      return { review: previous };
    }
    if (reviews.size >= 100) throw new DemoError("CAPACITY_REACHED: restart the local demo");
    const request = {
      requestId: randomUUID(), deploymentId, reason, status: "awaiting-human-review"
    };
    reviews.set(key, request);
    return { review: request };
  }));
  return server;
}

export function createDemoApp() {
  const app = express();
  const reviews = new Map();
  // Loopback binding plus Host/Origin checks reduce accidental browser/DNS exposure.
  app.use((req, res, next) => {
    if (req.hostname !== "127.0.0.1" || req.headers.origin) {
      res.status(403).json({ error: "LOCAL_DEMO_ONLY" });
      return;
    }
    next();
  });
  app.use(express.json({ limit: "16kb" }));
  app.get("/health", (_req, res) => res.json({ status: "local-demo", authentication: "none" }));
  app.post("/mcp", async (req, res, next) => {
    const server = createMcpServer(reviews);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true
    });
    res.on("close", () => {
      void server.close().catch(error => console.error("MCP close failed:", error.message));
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (error) {
      next(error);
    }
  });
  app.all("/mcp", (_req, res) => res.status(405).set("Allow", "POST").json({
    error: "METHOD_NOT_ALLOWED: stateless demo accepts POST only"
  }));
  app.use((error, _req, res, _next) => {
    console.error("Demo request failed:", error.message);
    if (res.headersSent) {
      res.destroy();
      return;
    }
    const status = error.type === "entity.too.large" ? 413
      : error.type === "entity.parse.failed" ? 400 : 500;
    res.status(status).json({ error: status === 500 ? "INTERNAL_ERROR" : "INVALID_BODY" });
  });
  return app;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const listener = createDemoApp().listen(3000, "127.0.0.1", () => {
    console.log("Synthetic local MCP demo is running. Leave this terminal open.");
    console.log("Browser / health check: http://127.0.0.1:3000/health");
    console.log("MCP clients: POST /mcp on the same host and port (not a browser page).");
    console.log("Run curl from a second terminal in the same environment. Stop with Ctrl+C.");
  });
  listener.on("error", error => {
    console.error("Cannot start demo:", error.message);
    process.exitCode = 1;
  });
}
