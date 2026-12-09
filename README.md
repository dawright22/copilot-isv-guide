# Copilot ISV guide

Draft practical guidance for ISVs building MCP-backed integrations and Agent
Skills for Microsoft 365 Copilot, within this guide is also the use of Git-Ape
an Agentic Platform Tool that use natural language and human control to deploy resources and engineering patterns. The method to build and deploy is your choice this article gives all available options.

**Draft, not a production reference or an endorsed Microsoft publication.**
The local sample is exercised over HTTP. OAuth, Microsoft 365 tenant integration,
package validation and public certification have not been completed. you

## Read

- [Blog draft](docs/01-blog-draft.md)
- [Technical guide and publishing walkthrough](docs/02-technical-guide.md)
- [GitHub resources, editorial approach and validation record](docs/03-resources-and-publication-brief.md)
- [Runnable MCP and Agent Skill sample](sample/README.md)

The sample exposes two read-only tools and one bounded write that creates an
in-memory human-review request. It cannot approve, deploy or destroy resources.
It uses synthetic fixtures and a fixed demo actor, not real authentication.

## Run locally

With Node.js 22+ and npm installed, start from the repository root.

**Windows (PowerShell):**

```powershell
Set-Location '.\sample'
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm start
```

**Linux (Bash):**

```bash
cd ./sample
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm start
```

In another terminal, check the running server.

**Windows (PowerShell):**

```powershell
Invoke-RestMethod 'http://127.0.0.1:3000/health'
```

**Linux (Bash; requires curl):**

```bash
curl --fail --silent --show-error http://127.0.0.1:3000/health
```

Leave the server running. In the second terminal, open the repository's `sample`
directory and invoke the tools (PowerShell or Bash):

```sh
npm run demo
```

This lists the tools and synthetic plans, then reads `demo-001`. To explicitly
create an in-memory review request, run `npm run demo -- --request-review`.
Neither command loads the Agent Skill or invokes a model.

After the tool calls finish, stop the server in the first terminal with Ctrl+C.
Do not tunnel or publicly expose the unauthenticated sample.
See the [sample's limits](sample/README.md#safety-and-completeness) before use.

## Scope and status

Git-Ape is experimental GitHub Copilot tooling, not a Microsoft 365 plugin.
This project reuses its separation of reusable skills, evidence and explicit
approval; it does not modify Git-Ape or claim universal registry compatibility.
Technical distribution, tenant governance and commercial SaaS billing are
separate concerns throughout the guide.

Public documentation was checked on 8 December 2026. Preview tooling and
supported publishing routes can change; recheck current official sources and
installed help before running tenant operations.

Private editorial coordination and unapproved partner case studies are
intentionally excluded. No open-source licence has been selected for this draft.
