# Agents, Skills or Plugins what to build and how to do it:
## A practical ISV publishing guide

**Editorial draft | 8 December 2026 | Not submitted for publication**

*Build a reusable tool service, package it with an agent skill, and choose the right distribution and commercial model.*

Your product already has the business logic. Your MCP server can expose it as tools. What comes next: a plugin, an agent, a registry entry, or a Marketplace offer?

For an independent software vendor, those are different engineering and publishing decisions. Mixing them up leads to familiar problems: a working endpoint that users cannot discover, a package that validates but cannot authenticate, or a public listing that customers still cannot use.

This guide separates those decisions using Git-Ape and Agent Skills as practical examples. The companion sample exposes synthetic deployment plans through MCP, adds a skill that explains how to review them, and demonstrates a bounded write: requesting human review. It does **not** deploy resources.

> **Scope:** Git-Ape is an experimental platform-engineering framework for GitHub Copilot, not a Microsoft 365 Copilot plugin or a production reference architecture. We reuse its engineering patterns; the MCP adapter in this guide is a new, standalone teaching sample. Microsoft 365 host support, preview features and publishing eligibility must be checked for your actual package. [1][2]

## Start with the layers, not the catalogue

An **MCP server** exposes tools and their contracts. It runs separately from the installable plugin. A **tool** is one callable operation, such as reading a deployment plan.

A **skill** describes a repeatable procedure: when to use a tool, what to check, when to stop, and what to report. It is not the tool implementation or a security boundary.

A **Microsoft 365 Copilot plugin** packages supported capabilities and connection metadata. Depending on the scenario, it can include skills, references to remote MCP servers and a declarative agent. The client decides which capabilities it supports and runs. A custom-engine agent or a Copilot Studio agent has its own authoring and delivery route; it is not automatically converted into this package. [2][3]

Finally, **distribution and commerce are separate concerns**. Direct sharing, an organisation catalogue and public Marketplace certification have different workflows. A paid SaaS offer adds a commercial lifecycle; it does not replace your integration package or authenticate the customer to your service. [4][5]

## Build a small tool surface first

Our scenario is deliberately narrow: help a developer inspect a proposed infrastructure deployment before a human reviews it.

The companion MCP server exposes:

| Tool | Behaviour | Side effect |
|---|---|---|
| `list_deployments` | Lists synthetic plans accessible to the demo actor | None |
| `get_deployment` | Returns a selected plan and its gate status | None |
| `request_review` | Creates a review request with an idempotency key | In-memory demo record only |

This borrows Git-Ape's separation of requirements, generation, security analysis, confirmation and execution. It does not expose a generic shell or give the model permission to deploy.

The important implementation detail is the contract. In the runnable Node.js sample, the read tool has both an input and output schema:

```javascript
server.registerTool("get_deployment", {
  description: "Read a synthetic deployment plan by ID. Gate not-run is not a pass.",
  inputSchema: { deploymentId: id },
  outputSchema: { deployment },
  annotations: readOnly
}, handle(({ deploymentId }) => ({
  deployment: visibleDeployment(deploymentId)
})));
```

`id`, `deployment`, `readOnly` and `handle` are defined in the accompanying `server.mjs`; this extract is not a standalone server.

The server returns structured data alongside text. It rejects invalid IDs, does not reveal whether an inaccessible plan exists, and distinguishes an error from a successful empty response. Repeating an identical review request returns the same request ID; reusing its key with different arguments fails.

These are deterministic guarantees in code, not promises in a prompt. Tool annotations help clients understand intent but do not grant or enforce permissions. [6]

## Add a skill without moving security into Markdown

Git-Ape's authoring framework separates agents, skills, prompts and cross-cutting instructions. Its optional `agent-building` pack brings together `agent-builder` and `wiqd`: one helps select and bound the application; the other guides the upstream authoring lifecycle. Community skills are opt-in, not bundled automatically with Git-Ape core. [7]

The sample's `review-deployment-plan` skill applies the same principle:

```markdown
---
name: review-deployment-plan
description: Review synthetic Git-Ape-style plans; never deploy or approve resources.
---

Read the selected plan through the configured MCP connector.
Report the observed gate result; not-run is not a pass.
Request review only after the user confirms the selected ID and reason.
Report awaiting-human-review, not approved or deployed.
```

This abbreviated example teaches the workflow. The companion includes the full skill and stop conditions. The standard requires a `SKILL.md` with `name` and `description`; client-specific packaging and activation still need verification. [8]

For an ISV, the reusable core is the authenticated business operation. Customisation belongs in procedures, terminology and permitted workflows. Neither a customer-written skill nor a returned document should be able to widen server-side permissions.

## Connect through the supported Microsoft 365 route

Use Work IQ Dev Tools (WIQD) to author the supported plugin package rather than guessing manifest fields. The companion guide walks through creating a project, adding the skill and registering an existing remote MCP endpoint. [3]

For example, after creating the project and registering an OAuth configuration:

The commands below work in Windows PowerShell and Linux Bash once `$mcpUrl` and `$oauthConfigId` have been set using the [shell-specific setup in the technical guide](02-technical-guide.md#source-authoring):

```sh
wiqd plugin add connector --name "Deployment Review" --description "Inspect plans and request human review" --url "$mcpUrl" --auth-type oauth --auth-reference-id "$oauthConfigId"
wiqd plugin validate --mode source --env dev
```

The endpoint and configuration ID are supplied by your authenticated test service, not by the unauthenticated local demo. The plugin references the service; it does not deploy or secure it.

**Be explicit about validation.** In the WIQD build inspected for this draft, bare `wiqd plugin validate` defaults to package validation and uploads the ZIP. Source mode is offline and has limited coverage. A source pass is not proof of working OAuth, skill behaviour, complete package validity or customer availability.

Provisioning, packaging, exact-ZIP validation and sharing are separate steps. Test in the intended Copilot experience with an authorised user, then repeat against the negative cases: another tenant, missing consent, expired tokens and unavailable downstream services. [3][4]

## Make identity part of the walkthrough

Before customer testing, replace the sample's fixed demo actor with an identity derived from a validated access token. Validate signature, issuer, audience and lifetime; check scopes or app roles as appropriate; and authorise each operation against the customer's entitlement and data boundary. Never trust a tenant ID supplied as a tool argument. [9]

For an Entra-protected MCP server, use the documented static OAuth registration route rather than assuming Entra provides dynamic client registration. Keep tokens and client secrets out of manifests and skill files. A manifest's `referenceId` points to a separately registered configuration; it is not a secret field. [10]

The companion guide includes an identity sequence and an acceptance checklist. It intentionally does not present the local fixture as a completed OAuth implementation.

## Choose distribution and commerce independently

| Goal | Route | What it does not prove |
|---|---|---|
| Test with selected users | `wiqd plugin share` on a shared deployment | Organisation catalogue publication |
| Submit inside an organisation | `wiqd plugin publish` | Administrator approval or public certification |
| Reach customers publicly | Eligible package through Partner Center | Installation, consent or successful use in every customer tenant |
| Charge through Marketplace | Applicable transactable commercial offer | Tool authorisation or Copilot compatibility |

Current Microsoft Learn guidance describes public submission through Partner Center, including WIQD tooling. However, WIQD's detailed Partner Center guide specifically limits its CLI lane to supported declarative-agent packages and directs standalone skill/connector-only plugins to portal submission. Our sample is skill/connector-only: use the portal guidance and confirm package eligibility, rather than promising a universal CLI publishing command. [4][11]

If you also sell a transactable SaaS service, design its purchase, activation, entitlement and subscription-change handling separately. Record the relationship between the public integration package and the commercial service. A free plugin can still require an existing paid service; disclose that accurately in the listing. [4][5]

## Turn failures into reusable diagnostics

Troubleshoot the layer that failed. If the tools do not appear, inspect `tools/list`, the packaged definitions and host discovery support. If sign-in fails, inspect the OAuth configuration, redirect URI, consent and token audience. If a call is forbidden, inspect authorisation and entitlement rather than removing authentication. [10]

Git-Ape contributes an especially useful operational rule: never weaken security to make a deployment succeed. The equivalent for an ISV integration is simple: do not switch to anonymous access because OAuth is difficult, and do not turn an authorisation error into an empty success.

## What comes next

Start with the [companion guide](02-technical-guide.md) and [runnable sample](../sample/README.md): run the MCP tests locally, inspect the skill, and identify the remaining identity and tenant checks before connecting it to Microsoft 365 Copilot.

The next articles can expand this foundation into authenticated customer onboarding, approved publishing evidence, and production operations. The goal is not another announcement. It is a path an ISV can reproduce, diagnose and support.

### Resources

1. [Git-Ape README and experimental-use notice](https://github.com/Azure/git-ape/blob/7c15fb29ca27d93b19264fb6e5940afed1fc4f41/README.md)
2. [Build and publish Microsoft 365 Copilot plugins for customers](https://learn.microsoft.com/plugins/isv-publisher-guide)
3. [WIQD: Build a plugin](https://microsoft.github.io/wiqd/getting-started/build-a-plugin/)
4. [Publish your plugin to Microsoft Marketplace](https://learn.microsoft.com/plugins/publish-plugin-publicly)
5. [Publish and release your AI app or agent](https://learn.microsoft.com/partner-center/marketplace-offers/artificial-intelligence-app-agent-publish-release)
6. [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
7. [Git-Ape authoring framework](https://github.com/Azure/git-ape/blob/7c15fb29ca27d93b19264fb6e5940afed1fc4f41/website/docs/authoring/framework.md) and [agent-building pack](https://github.com/Azure/git-ape/blob/7c15fb29ca27d93b19264fb6e5940afed1fc4f41/.github/skill-packs/agent-building/pack.json)
8. [Agent Skills specification](https://agentskills.io/specification)
9. [Microsoft identity platform: validate tokens](https://learn.microsoft.com/entra/identity-platform/access-tokens#validate-tokens) and [validate claims](https://learn.microsoft.com/entra/identity-platform/claims-validation)
10. [Configure remote MCP servers for Microsoft 365 Copilot plugins](https://learn.microsoft.com/plugins/configure-plugin-mcp-servers)
11. [WIQD: Publish to Partner Center](https://microsoft.github.io/wiqd/getting-started/publish-to-partner-center/)

**Editorial release gates:** complete authenticated target-host testing and approved screenshots; resolve the public package route with the product team; obtain editorial and legal review. Partner stories require separate approval. Remove this paragraph before blog publication.
