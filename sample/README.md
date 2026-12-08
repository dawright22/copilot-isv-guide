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

In a second terminal, check the running server.

**Windows (PowerShell):**

```powershell
Invoke-RestMethod 'http://127.0.0.1:3000/health'
```

**Linux (Bash; requires curl):**

```bash
curl --fail --silent --show-error http://127.0.0.1:3000/health
```

The server binds only to `127.0.0.1:3000`. Stop it with Ctrl+C.
Tests create an ephemeral listener and close it automatically.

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
