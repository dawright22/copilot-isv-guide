import { pathToFileURL } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

export async function runDemo({
  url = new URL("http://127.0.0.1:3000/mcp"),
  requestReview = false
} = {}) {
  const client = new Client({ name: "guide-walkthrough", version: "0.1.0" });
  async function call(name, args) {
    const result = await client.callTool({ name, arguments: args });
    if (result.isError) {
      throw new Error(`${name} failed: ${JSON.stringify(result.content)}`);
    }
    if (!result.structuredContent) {
      throw new Error(`${name} returned no structured result`);
    }
    return result.structuredContent;
  }
  try {
    await client.connect(new StreamableHTTPClientTransport(url));
    const { tools } = await client.listTools();
    const results = {
      tools: tools.map(tool => tool.name),
      list_deployments: await call("list_deployments", {}),
      get_deployment: await call("get_deployment", { deploymentId: "demo-001" })
    };
    if (requestReview) {
      results.request_review = await call("request_review", {
        deploymentId: "demo-001",
        reason: "Synthetic walkthrough review",
        idempotencyKey: "npm-demo-review-v1"
      });
    }
    return results;
  } finally {
    await client.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const args = process.argv.slice(2);
    if (args.length > 1 || (args.length === 1 && args[0] !== "--request-review")) {
      throw new Error("Usage: npm run demo [-- --request-review]");
    }
    const results = await runDemo({ requestReview: args.includes("--request-review") });
    console.log(JSON.stringify(results, null, 2));
  } catch (error) {
    console.error("MCP walkthrough failed:", error.message);
    console.error("Keep npm start running in another terminal in the same environment.");
    process.exitCode = 1;
  }
}
