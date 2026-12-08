# GitHub resources and publication brief

**Public-safe working draft | 8 December 2026 | Not submitted to a blog**

## GitHub resources

Repository metadata was checked on GitHub on 8 December 2026. Repository
availability is not proof of target-host compatibility, security review or
Microsoft certification.

| Resource | Practical use | Boundary |
|---|---|---|
| [Azure/git-ape](https://github.com/Azure/git-ape) | Evidence-first workflows, safety gates and core/community skill separation | Experimental GitHub Copilot tooling; not a Microsoft 365 plugin |
| [Git-Ape authoring framework](https://github.com/Azure/git-ape/blob/7c15fb29ca27d93b19264fb6e5940afed1fc4f41/website/docs/authoring/framework.md) | Agents versus skills versus prompts and instructions; evaluation contracts | Repository conventions extend the portable standard |
| [Git-Ape skill authoring](https://github.com/Azure/git-ape/blob/7c15fb29ca27d93b19264fb6e5940afed1fc4f41/website/docs/authoring/skills.md) | Skill anatomy, references, output contracts and stop conditions | Repository-specific tooling is not a universal host requirement |
| [agent-building pack](https://github.com/Azure/git-ape/blob/7c15fb29ca27d93b19264fb6e5940afed1fc4f41/.github/skill-packs/agent-building/pack.json) | Composition of `agent-builder` and `wiqd` | Opt-in guidance, not an installed/authenticated CLI |
| [agent-builder](https://github.com/Azure/git-ape/blob/7c15fb29ca27d93b19264fb6e5940afed1fc4f41/.github/community-skills/agent-builder/SKILL.md) | Gather, design, build, prove, approve, deliver and operate | Instructions are not an executable access-control mechanism |
| [wiqd community skill](https://github.com/Azure/git-ape/blob/7c15fb29ca27d93b19264fb6e5940afed1fc4f41/.github/community-skills/wiqd/SKILL.md) | Approval-aware guidance around the upstream lifecycle | Not the upstream WIQD coding-assistant plugin or the Microsoft 365 deliverable |
| [microsoft/wiqd](https://github.com/microsoft/wiqd) | Scaffolding, composition, validation, packaging and documented delivery | Verify preview/version and package-type support |
| [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk) | Canonical server/client transport and tool APIs | Default branch can differ from installed 1.x; use the sample lockfile |
| [microsoft/mcp-for-beginners](https://github.com/microsoft/mcp-for-beginners) | Cross-language MCP learning exercises | Not evidence of Microsoft 365 registry eligibility |
| [agentskills/agentskills](https://github.com/agentskills/agentskills) | Portable skill specification and reference tooling | A valid skill is not automatically a valid Microsoft 365 package |

### Source revisions

| Source | Observed main-branch commit |
|---|---|
| Azure/git-ape | `7c15fb29ca27d93b19264fb6e5940afed1fc4f41` |
| microsoft/wiqd | `1d18ff4fe405440f0f2777b9f87263d236809956` |
| microsoft/mcp-for-beginners | `56d83c40e9a8225df8feb0ac3aa1d574a2c6875d` |
| agentskills/agentskills | `83021e2be457a9b6679148719c1f6074f0ad975e` |

These are documentation/repository observations, not binary provenance for the
installed CLI. Sample dependency versions are independently pinned in
`sample/package.json` and `sample/package-lock.json`.

## Primary technical sources

| Source | Claim supported |
|---|---|
| [ISV publisher guide](https://learn.microsoft.com/plugins/isv-publisher-guide) | Distribution choices, package eligibility and customer availability |
| [Remote MCP configuration](https://learn.microsoft.com/plugins/configure-plugin-mcp-servers) | `agentConnectors`, separate runtime, authentication and discovery |
| [Public plugin publishing](https://learn.microsoft.com/plugins/publish-plugin-publicly) | Partner Center programme, package/listing evidence and certification |
| [WIQD build a plugin](https://microsoft.github.io/wiqd/getting-started/build-a-plugin/) | Source authoring, provisioning, packaging and sharing |
| [WIQD Partner Center guide](https://microsoft.github.io/wiqd/getting-started/publish-to-partner-center/) | CLI package eligibility and portal hand-off |
| [Token validation](https://learn.microsoft.com/entra/identity-platform/access-tokens#validate-tokens) | Signature, issuer, audience and multitenant token handling |
| [Claims validation](https://learn.microsoft.com/entra/identity-platform/claims-validation) | Scopes, application actors and per-operation authorisation |
| [MCP authorisation](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) | Generic protocol discovery, PKCE, resource indicators and registration |
| [Agent Skills specification](https://agentskills.io/specification) | Portable skill format and progressive disclosure |
| [Node.js MCP example](https://learn.microsoft.com/azure/app-service/tutorial-ai-model-context-protocol-server-node#add-mcp-server-to-your-web-app) | Tool registration and per-request stateless transport pattern |
| [AI app/agent publish and release](https://learn.microsoft.com/partner-center/marketplace-offers/artificial-intelligence-app-agent-publish-release) | Separate commercial offer and SaaS fulfilment lifecycle |

Identity and commerce guidance was partly reviewed through official search
excerpts, not a full implementation or certification-policy audit.

### Documentation disagreements

The [30 September WIQD developer blog](https://devblogs.microsoft.com/microsoft365dev/bring-your-plugin-to-microsoft-copilot-with-wiqd/)
describes bare plugin validation as offline and shows `--mode deep`. Inspected
WIQD `1.1.0-alpha.20261117.1` help instead defaults to package upload and lists
`source`, `package` and `marketplace`. The drafts use explicit source/package
modes, matching installed help and the current WIQD walkthrough.

The broad Learn publishing page describes `wiqd publish pc` for plugins. The
more specific WIQD Partner Center guide limits that CLI lane to supported
declarative-agent packages and directs standalone skill/connector-only packages
to the portal. This sample is skill/connector-only. Its actual public package
eligibility still requires product review; no dummy agent is added to fit a CLI.

## Marketplace Blog editorial approach

The structural model is
[Publishing AI apps and agents on Microsoft Marketplace: Partner Center configuration and offer setup](https://techcommunity.microsoft.com/blog/Marketplace-Blog/publishing-ai-apps-and-agents-on-microsoft-marketplace-partner-center-configurat/4521990),
published 26 May 2026.

The draft follows its outcome-led introduction, place in a technical series,
concrete implementation decisions, validation, operational responsibilities
and curated resources. The text is original; the commercial article's SaaS
requirements are not presented as universal plugin requirements.

A [Marketplace community-team reply dated 25 March 2026](https://techcommunity.microsoft.com/discussions/marketplace-forum/managing-your-microsoft-marketplace-community-subscriptions/4270358/replies/4505645)
describes blog publishing access as case by case in partnership with the
community team. This is an editorial coordination route, not a guaranteed
self-service publishing entitlement.

Before submission, confirm the current intake owner, house template and length,
technical/security/legal review, accessibility and screenshot standards,
code ownership/licensing, publication lead time and any launch dependencies.
No editorial outreach or blog submission has been performed.

### Proposed series

| Article | Reader outcome | Release evidence needed |
|---|---|---|
| 1. From MCP server to Microsoft 365 Copilot | Run the sample and distinguish tools, skills, packages and distribution | Local protocol evidence plus reviewed terminology and publishing eligibility |
| 2. Package, validate and publish | Reproduce supported OAuth, exact-ZIP validation and customer onboarding | Authorised test-tenant run, screenshots, package digest and confirmed public route |
| 3. Operate and commercialise | Diagnose failures, service customers and integrate commercial entitlements | Operational exercises and offer-specific commercial review |

Resolve Article 2's host/publishing uncertainties first while using the local
sample as the shared implementation. Partner case studies require explicit
approval, sanitised reproduction evidence and permission for quotes/screenshots.
No unapproved partner implementation claims are included here.

## Validation and structured self-review

The original sample was exercised on Windows with Node.js `v26.13.0`,
SDK `1.32.2`, Express `5.3.0` and Zod `4.6.7`. JavaScript syntax checks and the
locked-install test suite passed: 12 focused subtests plus their parent test,
13 reported tests and zero failures.

The original draft set's 29 unique public reference URLs returned HTTP 200 and
its Markdown code fences were balanced. Reachability is not proof of claim
accuracy or future availability. Before the initial commit, the repository copy
passed a fresh locked install, syntax checks and the same 13 reported tests.
Its six Markdown files passed local-link, code-fence and private-coordination
exclusion checks. Runtime source is unchanged from the exercised sample.

| Review area | Issue found | Resolution or remaining risk |
|---|---|---|
| Product identity | Coding-assistant and Microsoft 365 registries could be conflated | Explicit separation throughout |
| Identity | Synthetic filtering could be mistaken for real multitenant security | Fixed actor labelled unauthenticated; real identity tests not run |
| Consequential writes | A model's approval could be mistaken for authority to deploy | No deployment/approval tool; write creates a review request only |
| Replay | Repeated writes or changed arguments could create misleading records | Identical replay and changed-argument rejection tested; persistence not implemented |
| Error integrity | Missing/forbidden lookup could disclose existence or appear successful | Same accessible-not-found error and asserted `isError` |
| Local exposure | Browser/DNS behaviour could expose a loopback service | Loopback binding, Host/Origin checks and body limit; local processes remain trusted |
| Test validity | Node fetch did not send the intended forged Host | Switched to `node:http.request` and reran successfully |
| CLI freshness | Older validation examples could unexpectedly upload | Explicit validated modes; no uploads performed |
| Public eligibility | Skill/connector-only package could be promised a declarative-agent CLI lane | Portal hand-off and product-review gate |
| Maintenance | Stateless transport could be reused across unrelated requests | Fresh MCP server/transport per request |
| Publication privacy | Private coordination could enter a public repository | Internal notes and unapproved partner details excluded; session originals preserved |
| Evaluation sequencing | Skill prompts appeared before host setup and could be mistaken for npm tests | On 9 December 2026, separated local tool tests from manual host evaluation, moved prompts after setup, and documented missing injection-fixture preparation. Documentation link/fence and sequencing checks passed; no runtime source changed |
| Instruction clarity | The revised Step 5 still described future prerequisites instead of a concrete local task | Replaced it with a sample-directory file-read command, a request/instruction/tool mapping and an explicit end to the local walkthrough. Clarified that conversational confirmation is not enforced by the demo server |
| Distribution readability | Section 8's diagram labels were truncated in the reader's view | Replaced the flowchart with separate audience/distribution and commerce decision tables, retaining eligibility, administrator approval and customer setup boundaries |
| Linux instructions | PowerShell-only navigation, file reads, health checks and hashing blocked Bash readers | Added Linux alternatives and labelled shared commands. Quoted variable arguments, retained placeholder/file guards and stopped dependent validation after a failed connector-add command |
| Local walkthrough completeness | The guide stopped the server before showing a non-runnable SDK fragment, and startup advertised a POST-only endpoint as a browser link | Added `npm run demo` with read-only defaults and an explicit optional review request; moved shutdown after tool calls; changed the clickable startup URL to `/health` |
| Connection diagnosis | A successful browser request and refused Ubuntu curl connection were initially conflated | Recorded the user's Windows-npm/Linux-curl mismatch and added WSL runtime checks; retained loopback binding and distinguished HTTP 405 from connection refusal |

For the Linux documentation update, all 16 Bash/shared command blocks passed
`bash -n`. Git Bash on Windows exercised the skill read, placeholder rejection,
quoted connector/ZIP arguments containing spaces, stop-on-failed-add behaviour,
missing-file rejection and SHA-256 output without tenant calls. Markdown
fences, local links and affected heading anchors passed checks.
Native Linux execution was not available for this validation; Linux-specific
runtime behaviour, tool installation and WIQD authentication remain unverified.
No server/test implementation changed, so the Node.js suite was not rerun for
this documentation-only update.

The subsequent runnable-client update changed runtime source and added one
focused integration subtest. A fresh locked install, syntax checks and the full
suite passed: 13 subtests plus their parent, 14 reported tests, zero failures.
A separate Windows CLI exercise verified the startup health link, GET `/health`,
expected GET `/mcp` rejection, `npm run demo` read output, explicitly requested
review creation/replay and a nonzero client exit after server shutdown. The
temporary server was stopped; local Markdown links and fences passed checks.
Self-review ensured the default command does not write or claim skill/model
evaluation, and the optional write uses only the bounded synthetic review tool.
Native WSL/Linux execution and resolution on the user's machine remain
unverified; these checks do not claim to validate that environment.

No hosted TLS/OAuth implementation, sign-in/refresh test, real cross-tenant
test, target-host skill evaluation, Microsoft 365 package validation,
catalogue submission, public eligibility confirmation, certification or SaaS
fulfilment test has been completed. Dependencies are pinned, not independently
audited. No open-source licence has been selected for the new sample.

This is a draft guide with a locally exercised teaching sample, not a
production-ready integration or certified publication.
