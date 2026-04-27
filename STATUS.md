# AgentHub — Status & Future Scope

> Living document tracking the current state of the MVP and the roadmap ahead.

Last updated: 2026-04-27

---

## Current MVP Capabilities (v1.0)

### What works right now

| Feature | Status | Notes |
|---|---|---|
| Email/password auth | ✅ | bcrypt hashed, JWT signed |
| Google OAuth | ✅ | ID token verified server-side |
| Alias (@handle) system | ✅ | Unique, validated, lookup endpoint |
| Agent CRUD | ✅ | 5 agent types, soft status |
| Session lifecycle | ✅ | Create / update status / view detail |
| Activity logs | ✅ | Structured, level-filtered, terminal UI |
| In-app notifications | ✅ | Auto-created on session complete/fail |
| Slack Webhook alerts | ✅ | Rich Block Kit messages |
| Email alerts | ✅ | HTML templates via Nodemailer |
| Dashboard stats | ✅ | Total cost, tokens, agents, sessions |
| Session detail page | ✅ | Stats + prompt + output + inline logs |
| Settings page | ✅ | Profile, alias, password, Slack config |
| Rate limiting | ✅ | Global + auth-specific |
| Pagination | ✅ | All list endpoints |
| Responsive UI | ✅ | Tailwind, mobile-friendly |

---

## Known Limitations

### Technical Debt
- **No WebSockets**: Session status updates require page refresh; polling is client-initiated
- **No refresh tokens**: JWTs expire in 7 days and cannot be renewed without re-login
- **Google OAuth frontend stub**: The login page has a placeholder — requires loading the Google Identity Services SDK and wiring up the `idToken` flow
- **No file uploads**: Agent configuration cannot include file attachments
- **Single-region DB**: No read replicas or sharding — throughput limited by one Postgres instance
- **No test suite**: Unit, integration, and e2e tests are absent from v1

### Product Gaps
- No real-time streaming of agent output (only stored after session ends)
- No budget limits per agent (alerting only — no hard cap enforcement)
- No team workspace (single-user mode only)
- No API key management (users manage agent keys themselves in config)
- No audit log for admin actions
- No billing system

---

## Scaling Challenges

| As you grow | Problem | Solution |
|---|---|---|
| 1k+ sessions/day | Log table bloat | Partition logs by date; archive to S3 |
| 10k+ users | Single Postgres | Read replicas + connection pooling (PgBouncer) |
| Real-time demand | Polling lag | Upgrade to WebSockets or SSE |
| Cost analytics | Raw aggregations | Pre-computed materialized views or a BI tool |
| Multi-region | Latency | Edge DB (Neon, Turso) or regional replicas |
| File storage | Config / output files | Add S3/R2 integration |

---

## Detailed Future Roadmap

### Phase 2 — Real-time & Collaboration (Q3 2026)

#### 2.1 Live Session Streaming
- WebSocket or Server-Sent Events connection per session
- Stream agent stdout/stderr directly into the session detail terminal view
- Show a live "typing" indicator when agent is computing
- Allow users to inject follow-up prompts mid-session

#### 2.2 Team Workspaces
- Org model: `Organization ──< Member ──< Workspace ──< Agent`
- Invite members via email with role-based access (Owner, Admin, Member, Viewer)
- Shared agent pool within a workspace
- Per-workspace Slack + email notification settings
- Workspace-level cost dashboard

#### 2.3 Collaborative Sessions
- Share a session read-only link (public or token-gated)
- Comment thread on a session
- Tag team members with @alias mentions in comments
- Session approval workflow: agent output must be approved before applying

---

### Phase 3 — AI Enhancements (Q4 2026)

#### 3.1 Intelligent Session Analysis
- Use Claude API to auto-summarize session output
- Auto-tag sessions by inferred task category (refactor, test, debug, docs)
- Highlight anomalies: unusually high token cost, repeated failures on same agent
- "Session quality score" based on output completeness and cost efficiency

#### 3.2 Prompt Library
- Save and reuse prompts as named templates
- Prompt version history with diffs
- Share prompts with workspace members
- AI-suggested prompt improvements based on past session outcomes

#### 3.3 Smart Routing
- Multi-agent mode: given a task, auto-route to the best agent based on historical performance
- A/B test two agents on the same prompt and compare outputs
- Cost optimizer: suggest switching from Opus to Sonnet when task complexity is low

#### 3.4 Automated Workflows
- Cron-triggered sessions (schedule agent runs like CI jobs)
- Webhook trigger: POST to AgentHub to start a session from GitHub Actions, Slack, etc.
- Chained sessions: session B starts when session A completes successfully
- Condition-based branching: route to different agents based on session output patterns

---

### Phase 4 — Enterprise Features (Q1 2027)

#### 4.1 SSO & Advanced Auth
- SAML 2.0 / OIDC SSO (Okta, Azure AD, Google Workspace)
- SCIM provisioning for automatic user management
- Session token scoping (read-only, write, admin)
- IP allowlisting per organization

#### 4.2 Compliance & Audit
- Immutable audit log: every action logged with actor, timestamp, IP
- Export audit log as CSV / SIEM-compatible JSON
- Data residency selection (EU, US, APAC)
- SOC 2 Type II compliance posture
- Agent output redaction: auto-mask PII/secrets in stored outputs

#### 4.3 Budget & Cost Controls
- Per-agent hard budget limits (block new sessions when limit hit)
- Per-user soft limits with manager approval workflow
- Monthly budget reset + rollover tracking
- Chargeback reports: export cost per team / project / agent

#### 4.4 Custom Agent SDK
- Publish `agenthub-sdk` (npm) for custom agent developers
- SDK wraps session create/update/log APIs into a simple interface:
  ```js
  const session = await AgentHub.startSession({ agentId, title, prompt });
  session.log('info', 'Processing file...');
  await session.complete({ output, tokensUsed, cost });
  ```
- Language support: TypeScript, Python, Go
- OpenTelemetry-compatible trace export

#### 4.5 Org-level Observability
- Org-wide cost heatmap (agent × time × cost)
- p50/p95/p99 session duration per agent
- Failure rate trending with anomaly detection
- Weekly digest email to org owners

---

### Phase 5 — Monetization (Q2 2027)

#### 5.1 Pricing Tiers

| Tier | Price | Limits |
|---|---|---|
| **Free** | $0/mo | 2 agents, 50 sessions/mo, 7-day log retention |
| **Pro** | $19/mo | Unlimited agents, unlimited sessions, 90-day retention, Slack + email |
| **Team** | $49/mo (up to 5) | Everything Pro + workspaces, roles, shared agents |
| **Enterprise** | Custom | SSO, SAML, SCIM, SLA, dedicated support, custom data retention |

#### 5.2 Usage-Based Add-ons
- Extra log retention: $5/mo per additional 90 days
- AI session analysis: $0.01 per session analyzed
- Custom integrations: PagerDuty, Datadog, Linear — $10/mo each

#### 5.3 Marketplace
- Allow third-party developers to publish agent templates / prompt packs
- Revenue share: 70% to creator, 30% to AgentHub
- Featured placement auction for enterprise agent providers

---

### Phase 6 — Performance & Infrastructure (Ongoing)

- **Caching layer**: Redis for session stats aggregations (TTL 60s)
- **Background jobs**: BullMQ queue for email/Slack delivery, session cleanup
- **CDN**: Static asset delivery via Cloudflare
- **Database**: Migrate long-term log storage to ClickHouse or TimescaleDB
- **Search**: Elasticsearch for full-text log and session search
- **Multi-tenancy hardening**: Row-level security in Postgres (RLS policies)
- **API versioning**: `/api/v1/` → `/api/v2/` with deprecation notices
- **OpenAPI spec**: Auto-generate Swagger docs from route definitions

---

## Technical Improvements (Short Term)

These can be delivered without major architecture changes:

- [ ] Add refresh tokens (Redis blacklist for logout)
- [ ] Wire up Google Identity Services SDK for real Google login
- [ ] Add Jest + Supertest integration test suite (target: 80% coverage)
- [ ] Add Playwright e2e tests for auth + agent CRUD flows
- [ ] Add OpenAPI/Swagger docs (`swagger-ui-express`)
- [ ] Add `PATCH /sessions/:id/cancel` as a dedicated endpoint
- [ ] Add session export (download as JSON / CSV)
- [ ] Add dark mode toggle in Settings
- [ ] Add agent health check endpoint (ping agent's `endpoint` URL)
- [ ] Add session search by title

---

## Feedback Channels

- GitHub Issues: bug reports and feature requests
- Roadmap voting: users upvote features via in-app feedback widget
- Customer interviews: scheduled quarterly with Pro and Team subscribers
