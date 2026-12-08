# Git-Ape-style MCP review sample

Local-only, synthetic teaching sample for the accompanying ISV guide.
Not Git-Ape core, a Microsoft 365 plugin package, an OAuth implementation,
an Azure deployment tool or a production reference.

## Run

Prerequisites: Node.js 22+ and npm. Open a terminal in this `sample` directory.
The following commands are the same in Windows PowerShell and Linux Bash:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm start
```

After `npm start`, leave that terminal running. Open a second terminal in the
same environment (the same machine, WSL instance or container) to check the
server. `npm test` starts and stops its own temporary server; it does not leave
a service listening on port 3000.

**Windows (PowerShell):**

```powershell
Invoke-RestMethod 'http://127.0.0.1:3000/health'
```

**Linux (Bash; requires curl):**

```bash
curl --fail --silent --show-error http://127.0.0.1:3000/health
```

Expected health response: `{"status":"local-demo","authentication":"none"}`.
Keep the server running, then open this `sample` directory in the second terminal
and call the MCP tools (same commands in PowerShell and Bash):

```sh
npm run demo
```

The client initialises MCP, discovers the three tools, lists accessible plans and
reads `demo-001`. Output includes `planned` and gate `not-run`. It performs no
write and does not load the skill or invoke a model.

For an optional in-memory review request:

```sh
npm run demo -- --request-review
```

This adds a review with reason `Synthetic walkthrough review` and status
`awaiting-human-review`; it does not approve or deploy resources. Repeating it
against the same running server returns the same request ID, using the fixed
idempotency key `npm-demo-review-v1`.

**Only after these tool calls**, stop the server in the first terminal with
Ctrl+C. Restart `npm start` if you want to call the tools again. The server binds
only to `127.0.0.1:3000`; tests use an ephemeral listener and close it automatically.

### Interpret the output

| Output | Meaning |
|---|---|
| Final test summary with `fail 0` and all tests passing | The local test suite passed |
| `Demo request failed: request entity too large` during `npm test` | Expected log from the oversized-body rejection test, not a failed test; check the final test summary |
| `{"status":"local-demo","authentication":"none"}` | The GET `/health` check succeeded |
| `METHOD_NOT_ALLOWED: stateless demo accepts POST only` | A browser or GET request reached `/mcp`; open `/health` instead. MCP clients use POST with protocol messages |
| `curl: (7) Failed to connect` | No connection was established from that terminal; check the server is still running in the same environment and inspect its errors. This is different from an HTTP 405 response |

The clickable startup link opens `/health`. There is no browser chat UI, and
visiting `/mcp` is not a valid MCP protocol test. Do not expose the demo publicly
or change its loopback binding to work around a connection failure.

For WSL Ubuntu, run `node -p 'process.platform'` and `command -v node npm`.
The platform must be `linux`, with Linux executable paths, not Windows npm
under `/mnt/c/Program Files/`. Install a Linux Node.js 22+ runtime if necessary,
then reinstall dependencies with the documented `npm ci` command.

## What the tests do and do not evaluate

`npm test` runs `node --test server.test.mjs`. It calls MCP tools directly over
local HTTP to check protocol and server behaviour. It does **not** load
`SKILL.md`, invoke a language model, accept natural-language test prompts or
connect to Microsoft 365. `npm start` only starts the local server.

Read the skill locally, then defer its behavioural evaluation until an
authenticated HTTPS service and supported Microsoft 365 plugin are configured,
validated and available to an approved tester. Enter the example prompts in
that Copilot experience, not in the npm test process. Follow
[the target-host evaluation instructions](../docs/02-technical-guide.md#evaluate-the-skill-in-the-target-host)
for prerequisites, synthetic fixtures and evidence. No automated model evaluator
or authenticated remote deployment is supplied here.

## Contents

- `server.mjs`: two read tools and one in-memory review-request write over
  stateless Streamable HTTP.
- `client.mjs`: runnable SDK client for `npm run demo`, with an explicit optional
  review-request write.
- `server.test.mjs`: SDK-client protocol and domain tests over loopback HTTP.
- `skills/review-deployment-plan/SKILL.md`: an Agent Skill, not an installed
  Microsoft 365 package.
- `package-lock.json`: exact resolved dependency tree.

Known domain errors return MCP `isError: true`. A write retry with the same
normalised arguments and idempotency key returns the original review ID.
Different arguments with the same key fail.

## Safety and completeness

There is **no authentication**. A fixed synthetic actor illustrates filtering;
it does not establish real tenant/user isolation. Loopback is not a defence
against another local process. Do not tunnel or publicly expose this server.

No Azure, GitHub or Microsoft 365 credentials or APIs are used. No files are
read as deployment plans. No deployment, destruction or approval tool exists.
`request_review` writes only in-memory synthetic data, capped at 100 records.
Restart loses records and idempotency history. Nothing is durably submitted.

The MCP tools have input/output schemas. The stateless transport uses POST;
GET/SSE and DELETE return 405. A supported remote client/host may have additional
transport, authentication and protocol-version requirements.

The skill's instructions are not an authorisation boundary. Replace the actor
with validated identity, implement object/entitlement policy, persistent storage,
operational controls and end-to-end security tests before developing a real
authenticated remote version. Review licences and dependency advisories before
redistribution; this draft does not assign an open-source licence.

## Sources

- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Microsoft Learn Node.js MCP example](https://learn.microsoft.com/azure/app-service/tutorial-ai-model-context-protocol-server-node#add-mcp-server-to-your-web-app)
- [Git-Ape](https://github.com/Azure/git-ape)
- [Agent Skills specification](https://agentskills.io/specification)
