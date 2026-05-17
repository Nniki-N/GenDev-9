# CHECK24 ChatGPT Proxy MCP (GenDev round 9)

A single ChatGPT-facing MCP proxy that aggregates four mocked vertical MCP servers (hotels, flights, simcards, insurance) into one connector URL.

## Quick links

| What | URL |
|---|---|
| Demo video (max 5 min) | _TODO: paste link here_ |
| Public proxy MCP (for ChatGPT / MCP Inspector) | https://mcp-proxy-858792432432.us-central1.run.app/mcp |
| Operator dashboard | https://mcp-proxy-858792432432.us-central1.run.app/dashboard |
| Vertical report (per team) | https://mcp-proxy-858792432432.us-central1.run.app/dashboard/vertical-report.html?vertical=hotels |
| Any extra link | _TODO: paste here if needed_ |

## Hosting

The proxy and the four vertical MCPs are deployed on Google Cloud Run. Cloud Run is a serverless container platform, which means each service scales to zero instances when idle. This affects reachability in one specific way: the very first request after a quiet period triggers a cold start (typically a few seconds for the proxy plus a similar delay on each vertical the registry refreshes against), so the first prompt in a fresh ChatGPT session or MCP Inspector connection may pause briefly before tools appear. Subsequent calls return in normal latency. ChatGPT and MCP Inspector handle the delay transparently; no retry is needed.

Cloud Run gives us HTTPS by default (required by ChatGPT connectors), routes Streamable HTTP cleanly, and lets the proxy and each vertical scale independently. The trade-off is the scale-to-zero cold start above. If reviewers find the cold start annoying we can set `min-instances=1` on the proxy service; for a free-tier demo I kept it at zero.

## Mandatory deliverables, mapped

| Requirement | Where |
|---|---|
| Single ChatGPT-facing MCP, verticals behind it | `proxy/src/server.ts` (`/mcp`), `proxy/src/registry.ts` |
| Mocked vertical MCPs | `verticals/{hotels,flights,simcards,insurance}` |
| Versioning | `proxy/src/versioning.ts` + each vertical's `/manifest` |
| Feedback to verticals | `proxy/src/conformance.ts`, `feedback.ts`, dashboard, `/api/feedback/<v>`, `/dashboard/vertical-report.html?vertical=<v>` |

## Conformance gate

`proxy/src/conformance.ts` rejects tools that violate Apps SDK / MCP expectations: invalid name format, name too long after namespacing, missing or too-long description, internal-looking name, mutation verbs without `destructiveHint`. Rejected tools never reach ChatGPT and are reported back to the vertical team. The hotels mock intentionally violates two rules to demo this end to end.

## Feedback to verticals

- Dashboard inline ("Show feedback" per vertical card) for operators.
- `/dashboard/vertical-report.html?vertical=<name>` is report for the owning vertical team.
- `/api/feedback/<name>` returns JSON. Vertical teams can gate CI on `summary.rejected == 0`.

Every issue carries a code, a message, and a concrete suggestion.

## Per-vertical scoped QA

`/mcp/scope/<vertical>` exposes only that vertical's tools through the same proxy code path customers use. A vertical team adds this URL as a ChatGPT connector to test their surface without other verticals appearing in the session.

Protect it by setting `VERTICAL_<NAME>_QA_KEY=<secret>` in the proxy environment. Unset means open (intended for local dev).

## Versioning concept

Each vertical exposes `GET /manifest` with `version`, `sdkVersion`, `minProxyVersion`. On boot the proxy enforces, against each vertical, that the proxy version meets `minProxyVersion` (same major required) and that the proxy's MCP SDK shares a major with the vertical's `sdkVersion`. Any mismatch disables the vertical with a readable `disableReason` on the dashboard and `/api/versions`.

Who does the work when something changes:

- Vertical patch or minor: that vertical team. Auto-detected.
- Vertical breaking change: vertical bumps major plus `minProxyVersion`. Proxy disables them until ops upgrade.
- Proxy patch or minor: ops only. Verticals untouched.
- Proxy major or SDK bump: ops upgrade the proxy; verticals follow at their own pace. Until they do they show as disabled.

The same-major policy is intentionally conservative: it rejects some working configurations but prevents silent wire-level skew.

## ChatGPT-specific adaptation

Generic MCP aggregation is in `registry.ts`. ChatGPT-specific quirks are isolated in `proxy/src/appsSdkMeta.ts`: when a tool has `_meta.ui.resourceUri`, the proxy projects `openai/outputTemplate` and a default `openai/toolInvocation/invoking`. Tool descriptions and titles are never rewritten.

## Local development

```
npm install
npm run start
```

Then point MCP Inspector (`npx @modelcontextprotocol/inspector`, Streamable HTTP) at `http://localhost:3000/mcp`.

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Proxy HTTP port. |
| `VERTICAL_<NAME>_URL` | localhost ports 3001 to 3004 | Override a vertical's MCP URL. |
| `VERTICAL_<NAME>_ENABLED` | `true` | Set `false` to skip a vertical at boot. |
| `VERTICAL_<NAME>_QA_KEY` | unset | Required key for `/mcp/scope/<name>` when set. |

## Other

ChatGPT only talks to the proxy. Verticals stay internal. Non-conforming tools are withheld from the merged catalog. Scoped QA endpoints are key-gated when keys are set. QA keys are env vars only and never logged.

## Trade-offs and limits

- Cross-vertical model disambiguation is best-effort. Namespacing tool names (`hotels_searchHotels`) prevents wrong-vertical execution, but description quality drives model choice.
- Conformance is rule-based. Adding a rule is one function plus an issue code.
- The proxy reports rather than auto-rewrites unsafe metadata (e.g. missing `destructiveHint`). The team has to fix any reported issue.

## What I would ship next

OTel spans on every `tools/call`, a CI-friendly `--dry-run` conformance CLI for vertical teams, a "rewrite and adapt" mode on the gate, conversation-level correlation IDs, a widget sandbox page.
