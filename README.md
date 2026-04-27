# AgentHub — Terminal-First Coding Agent Manager

> Manage, monitor, and orchestrate your AI coding agents from a unified SaaS dashboard.

![AgentHub Dashboard](https://via.placeholder.com/1200x600/6366f1/ffffff?text=AgentHub+Dashboard)

---

## Table of Contents

- [Product Overview](#product-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Setup Instructions](#setup-instructions)
- [Running the Project](#running-the-project)
- [Testing the Project](#testing-the-project)
- [Screenshots](#screenshots)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Deployment](#deployment)

---

## Product Overview

AgentHub is a **production-ready SaaS platform** for developers who run multiple AI coding agents — Claude Code, GitHub Copilot, Cursor, OpenAI Codex, or custom agents.

Instead of context-switching between terminals, logs, and cost dashboards, AgentHub gives you:

- **One dashboard** to register and manage all your agents
- **Session tracking** with token counts, cost, duration, and status
- **Terminal-style log viewer** with level filtering
- **Slack + Email alerts** when sessions complete or fail
- **Alias system** (`@handle`) for team collaboration
- **JWT + Google OAuth** authentication

### Target Users

- Solo developers running multiple AI coding tools
- Engineering teams coordinating AI agent usage
- Tech leads tracking AI spend and productivity

---

## Features

### Core
- [x] Register & manage AI agents (Claude Code, Copilot, Cursor, Codex, Custom)
- [x] Track sessions: status, tokens used, cost, duration
- [x] Terminal-style activity log viewer
- [x] Notification center (in-app)
- [x] Dashboard with usage stats (total cost, tokens, sessions)

### Auth
- [x] Email/password signup & login (bcrypt hashed)
- [x] Google OAuth via ID token verification
- [x] JWT session tokens (7-day expiry)
- [x] Protected routes (frontend + backend)
- [x] Unique `@alias` handle per user

### Integrations
- [x] Slack Webhook notifications (session complete/failed, budget alerts)
- [x] Email notifications via Nodemailer (welcome email, session alerts)

### Infrastructure
- [x] Rate limiting (global 500 req/15m, auth 20 req/15m)
- [x] Request logging with Winston
- [x] Helmet security headers
- [x] Pagination on all list endpoints
- [x] Soft error handling + global error middleware

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 14 (App Router), TypeScript, TailwindCSS |
| **State** | Zustand (auth), React Query (server state) |
| **Forms** | React Hook Form |
| **Backend** | Node.js, Express 4 |
| **ORM** | Prisma 5 |
| **Database** | PostgreSQL |
| **Auth** | JWT (jsonwebtoken), bcryptjs, Google OAuth (google-auth-library) |
| **Email** | Nodemailer |
| **Logging** | Winston |
| **Security** | Helmet, express-rate-limit, express-validator |

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Browser                            │
│   Next.js 14 App (React + TailwindCSS + Zustand)        │
│   Port 3000                                             │
└─────────────────────┬───────────────────────────────────┘
                      │ REST (JSON / JWT Bearer)
┌─────────────────────▼───────────────────────────────────┐
│                  Express API                            │
│   Auth → Agents → Sessions → Logs → Notifications       │
│   Middleware: JWT auth, rate limit, Helmet, validator    │
│   Port 4000                                             │
└──────────┬─────────────────┬───────────────────────────┘
           │                 │
     ┌─────▼──────┐   ┌──────▼──────────┐
     │ PostgreSQL │   │ External Services│
     │ (Prisma 5) │   │  Slack Webhooks  │
     └────────────┘   │  SMTP / Email    │
                      │  Google OAuth    │
                      └─────────────────┘
```

### Data Model Summary

```
User ──< Agent ──< Session ──< Log
User ──< Notification
```

- **User** has many Agents; each Agent has many Sessions
- **Session** has many Logs (structured activity trail)
- **Notification** is user-scoped, created when sessions reach terminal states

---

## Folder Structure

```
terminal-first-coding-agent-manager/
├── backend/
│   ├── app.js                    # Express app (middleware + routes)
│   ├── server.js                 # Entry point (DB connect, listen)
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── user.controller.js
│       │   ├── agent.controller.js
│       │   ├── session.controller.js
│       │   ├── log.controller.js
│       │   └── notification.controller.js
│       ├── middleware/
│       │   ├── auth.middleware.js      # JWT verify
│       │   └── validate.middleware.js  # express-validator check
│       ├── routes/
│       │   ├── auth.routes.js
│       │   ├── user.routes.js
│       │   ├── agent.routes.js
│       │   ├── session.routes.js
│       │   ├── log.routes.js
│       │   └── notification.routes.js
│       ├── services/
│       │   ├── slack.service.js       # Slack Blocks API
│       │   └── email.service.js       # Nodemailer templates
│       ├── prisma/
│       │   ├── schema.prisma          # Full Prisma schema
│       │   └── seed.js                # Demo data seeder
│       └── utils/
│           ├── logger.js              # Winston logger
│           └── helpers.js             # Shared utilities
│
├── frontend/
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
│       ├── app/
│       │   ├── layout.tsx             # Root layout (Toaster)
│       │   ├── page.tsx               # Redirect to /dashboard
│       │   ├── globals.css
│       │   ├── (auth)/
│       │   │   ├── login/page.tsx
│       │   │   └── signup/page.tsx
│       │   └── (dashboard)/
│       │       ├── layout.tsx         # Auth guard + Sidebar
│       │       ├── dashboard/page.tsx
│       │       ├── agents/page.tsx
│       │       ├── sessions/
│       │       │   ├── page.tsx
│       │       │   └── [id]/page.tsx  # Session detail
│       │       ├── logs/page.tsx
│       │       ├── notifications/page.tsx
│       │       └── settings/page.tsx
│       ├── components/
│       │   ├── ui/
│       │   │   ├── Button.tsx
│       │   │   ├── Card.tsx
│       │   │   ├── Badge.tsx
│       │   │   ├── Input.tsx
│       │   │   ├── Modal.tsx
│       │   │   └── Select.tsx
│       │   ├── layout/
│       │   │   ├── Sidebar.tsx
│       │   │   └── Header.tsx
│       │   └── features/
│       │       ├── AgentCard.tsx
│       │       ├── SessionRow.tsx
│       │       └── StatsCard.tsx
│       ├── hooks/
│       │   └── useAuth.ts             # Zustand auth store
│       ├── lib/
│       │   ├── api.ts                 # Axios instance + all API functions
│       │   └── utils.ts               # cn(), formatters, color maps
│       └── types/
│           └── index.ts               # Full TypeScript types
│
├── README.md
└── STATUS.md
```

---

## Setup Instructions

### Prerequisites

- Node.js ≥ 18 — check with `node --version`
- npm — check with `npm --version`
- PostgreSQL ≥ 14 **or** a free cloud database (see Step 3)

---

### Step 1 — Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd terminal-first-coding-agent-manager
```

Install backend packages:
```bash
cd backend
npm install
```

Install frontend packages:
```bash
cd ../frontend
npm install
```

---

### Step 2 — Create the `.env` Files

> ⚠️ Never commit `.env` to git. Only `.env.example` (which has no real secrets) should be committed.

**Backend:**
```bash
cd backend
cp .env.example .env
```

**Frontend:**
```bash
cd frontend
cp .env.example .env.local
```

Make sure `.env` is in your `.gitignore`:
```bash
echo ".env" >> ../.gitignore
```

---

### Step 3 — Set Up PostgreSQL (pick one option)

#### Option A — Local PostgreSQL (already installed)

Check if it's running:
```bash
psql --version
```

If not installed on Mac:
```bash
brew install postgresql@16
brew services start postgresql@16
```

Create the database:
```bash
psql -U postgres -c "CREATE DATABASE agenthub_db;"
```

Your `DATABASE_URL` in `backend/.env`:
```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/agenthub_db"
```
If you never set a Postgres password, omit it:
```
DATABASE_URL="postgresql://postgres@localhost:5432/agenthub_db"
```

#### Option B — Neon (free cloud Postgres, no install needed)

1. Go to [neon.tech](https://neon.tech) → Sign up free
2. Click **New Project** → give it a name → Create
3. On the dashboard click **Connection string** → copy it
4. Paste it as `DATABASE_URL` in `backend/.env`

---

### Step 4 — Generate a JWT Secret

Run this in your terminal to generate a secure random secret:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Copy the output and paste it into `backend/.env`:
```
JWT_SECRET=paste-the-output-here
```

---

### Step 5 — Set Up Email (pick one option)

Email is **optional** — the app runs fine without it. Emails are silently skipped if SMTP is not configured.

#### Option A — Resend (recommended, free, no app password needed)

1. Go to [resend.com](https://resend.com) → Sign up free (100 emails/day free)
2. Go to **API Keys** → **Create API Key** → copy the key
3. Add to `backend/.env`:
```
SMTP_HOST=smtp.resend.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=resend
SMTP_PASS=re_xxxxxxxxxxxxxxxxxxxx
SMTP_FROM=AgentHub <onboarding@resend.dev>
```

#### Option B — Gmail App Password

> Requires a personal Gmail account with 2-Step Verification enabled.

1. Go to [myaccount.google.com/security](https://myaccount.google.com/security)
2. Turn on **2-Step Verification** if not already on
3. Go directly to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
4. Under "App name" type `AgentHub` → click **Create**
5. Google shows a 16-character password — copy it
6. Add to `backend/.env`:
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-gmail@gmail.com
SMTP_PASS=xxxxxxxxxxxxxxxx
SMTP_FROM=AgentHub <your-gmail@gmail.com>
```

> **Can't find App Passwords?** If the option is missing, your account may be a Google Workspace (work/school) account. Use Option A (Resend) instead.

---

### Step 6 — Set Up Google OAuth (optional)

The app works without this. The Google login button shows a notice until this is configured.

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project (top-left dropdown → **New Project**)
3. Left sidebar → **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth 2.0 Client ID**
5. Application type → **Web application**
6. Under **Authorized JavaScript origins** add:
   ```
   http://localhost:3000
   ```
7. Click **Create** → copy the **Client ID** and **Client Secret**
8. Add to `backend/.env`:
   ```
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-client-secret
   ```
9. Add to `frontend/.env.local`:
   ```
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   ```

> ⚠️ Never put real credentials in `.env.example` — that file is committed to git and is public.

---

### Step 7 — Minimum `.env` to Start

Here is the minimum `backend/.env` needed to run locally (email + Google OAuth are optional):

```bash
PORT=4000
NODE_ENV=development
DATABASE_URL="postgresql://postgres@localhost:5432/agenthub_db"
JWT_SECRET=your-generated-secret-from-step-4
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
LOG_LEVEL=info
```

And the minimum `frontend/.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

---

### Step 8 — Push the Database Schema

```bash
cd backend
npx prisma db push
```

You should see: `Your database is now in sync with your Prisma schema.`

---

### Step 9 — Seed Demo Data (optional)

```bash
node src/prisma/seed.js
```

Creates:
- Demo account: `demo@agenthub.dev` / `password123`
- 2 sample agents
- 1 completed session with logs

---

### Step 10 — Run the Development Servers

Open two terminal windows.

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Running on http://localhost:4000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# Running on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Log in with the demo account (`demo@agenthub.dev` / `password123`) or click **Sign up** to create your own.

---

## Running the Project

### Both servers must be running at the same time

| Service | Command | URL |
|---|---|---|
| Backend API | `cd backend && npm run dev` | http://localhost:4000 |
| Frontend App | `cd frontend && npm run dev` | http://localhost:3000 |

Open two separate terminal windows and run one command in each.

### Verify the backend is healthy

Open a browser or run:
```bash
curl http://localhost:4000/health
```
Expected response:
```json
{ "status": "ok", "timestamp": "...", "version": "1.0.0" }
```

### Common startup errors and fixes

| Error | Fix |
|---|---|
| `DATABASE_URL not found` | `backend/.env` file missing — run `cp .env.example .env` |
| `Invalid rewrite found` | `frontend/.env.local` missing — run `cp .env.example .env.local` |
| `next.config.ts not supported` | Delete `next.config.ts`, use `next.config.mjs` instead |
| `ECONNREFUSED localhost:5432` | PostgreSQL is not running — run `brew services start postgresql@16` |
| `database "agenthub_db" does not exist` | Run `psql -U postgres -c "CREATE DATABASE agenthub_db;"` |
| Port 4000 already in use | `lsof -ti:4000 \| xargs kill` then restart |
| Port 3000 already in use | `lsof -ti:3000 \| xargs kill` then restart |

---

## Testing the Project

### 1. Auth Flow

**Sign up with email:**
1. Go to http://localhost:3000/signup
2. Fill in name, email, alias (e.g. `jane_dev`), and password
3. You should be redirected to `/dashboard` and see a "Welcome" toast

**Log in:**
1. Go to http://localhost:3000/login
2. Use `demo@agenthub.dev` / `password123`
3. Should land on dashboard with stats loaded

**Log out:**
1. Click **Sign out** at the bottom of the sidebar
2. Should redirect back to `/login`
3. Trying to visit `/dashboard` directly should redirect to `/login`

---

### 2. Agents

1. Go to **Agents** in the sidebar
2. Click **New Agent** → fill in name, pick type `Claude Code` → click **Create agent**
3. The agent card should appear in the grid with a green `active` badge
4. Click the `⋯` menu on the card → **Edit agent** → change the name → **Save changes**
5. Click `⋯` → **Delete** → confirm → card disappears

---

### 3. Sessions

1. On an agent card click **New Session**
2. Enter a title like `Refactor login module` → click **Start Session**
3. Go to **Sessions** in the sidebar — session should appear with status `running`
4. Click the session row to open the detail page
5. To mark it complete, call the API directly (simulating an agent completing):

```bash
curl -X PATCH http://localhost:4000/api/sessions/SESSION_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"COMPLETED","tokensUsed":3200,"cost":0.0180}'
```

Replace `SESSION_ID` with the ID from the URL and `YOUR_JWT_TOKEN` from localStorage (`agenthub_token`).

After patching:
- Session status changes to `completed`
- A notification is created (check the **Notifications** page)
- If Slack is configured, a message is posted to your channel
- If email is configured, you receive a session summary email

---

### 4. Logs

1. Go to **Logs** in the sidebar
2. You should see auto-created log entries from session start events
3. Use the level filter dropdown to filter by `ERROR`, `WARN`, etc.
4. To write a test log via API:

```bash
curl -X POST http://localhost:4000/api/logs \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"level":"WARN","message":"High token usage detected","source":"monitor"}'
```

---

### 5. Notifications

1. Go to **Notifications** in the sidebar
2. Complete a session (step 3 above) — a notification should appear automatically
3. Click the **Mark all read** button — unread dot disappears
4. Hover over a notification → click the trash icon to delete it

---

### 6. Settings

1. Go to **Settings** in the sidebar
2. Change your display name → **Save Profile** → name updates in sidebar
3. Change your alias → **Save Profile** → URL handle updates
4. Paste a Slack webhook URL → enable **Slack notifications** → **Save Preferences**
5. Click **Test Webhook** — check your Slack channel for a test message
6. Change password (email/password accounts only) → **Update Password**

---

### 7. API Health Check via curl

You can test any API endpoint directly. First get your token from the browser:
1. Open DevTools → Application → Local Storage → `agenthub_token`
2. Copy the token value

Then use it in curl:
```bash
# Get your profile
curl http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"

# List your agents
curl http://localhost:4000/api/agents \
  -H "Authorization: Bearer YOUR_TOKEN"

# List sessions
curl http://localhost:4000/api/sessions \
  -H "Authorization: Bearer YOUR_TOKEN"

# Dashboard stats
curl http://localhost:4000/api/users/me/stats \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Screenshots

### Where to save screenshots

Create this folder and save all screenshots there:
```
frontend/public/screenshots/
```

Reference them in this README like:
```markdown
![Dashboard](frontend/public/screenshots/dashboard.png)
```

### What screenshots to take and how

Take these 7 screenshots after the app is running with seed data:

| # | File name | Page URL | What to show |
|---|---|---|---|
| 1 | `login.png` | `/login` | The login card centered on the page |
| 2 | `signup.png` | `/signup` | The signup form with all fields visible |
| 3 | `dashboard.png` | `/dashboard` | Stats cards at top + recent sessions list below |
| 4 | `agents.png` | `/agents` | At least 2 agent cards in the grid with type badges |
| 5 | `sessions.png` | `/sessions` | Session list with mixed statuses (running, completed, failed) |
| 6 | `session-detail.png` | `/sessions/:id` | A completed session showing stats + log terminal |
| 7 | `logs.png` | `/logs` | The dark terminal log viewer with several entries |
| 8 | `settings.png` | `/settings` | Profile section + Slack webhook field visible |

### Tips for good screenshots

- Use the seed data (`node src/prisma/seed.js`) so there is real content visible
- Create 2–3 agents and 3–4 sessions with different statuses before screenshotting
- Use a browser window at **1280 × 800** for consistent sizing
- On Mac: `Cmd + Shift + 4` then drag to select the browser window area
- Or use browser DevTools → toggle device toolbar → set to 1280 × 800 → screenshot

### After saving screenshots, update this README

Replace the table above with actual images:

```markdown
## Screenshots

### Login
![Login](frontend/public/screenshots/login.png)

### Dashboard
![Dashboard](frontend/public/screenshots/dashboard.png)

### Agents
![Agents](frontend/public/screenshots/agents.png)

### Sessions
![Sessions](frontend/public/screenshots/sessions.png)

### Session Detail
![Session Detail](frontend/public/screenshots/session-detail.png)

### Logs
![Logs](frontend/public/screenshots/logs.png)

### Settings
![Settings](frontend/public/screenshots/settings.png)
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | API port (default: 4000) |
| `NODE_ENV` | No | `development` or `production` |
| `DATABASE_URL` | **Yes** | PostgreSQL connection string |
| `JWT_SECRET` | **Yes** | Secret for signing JWTs (use a long random string) |
| `JWT_EXPIRES_IN` | No | Token expiry (default: `7d`) |
| `FRONTEND_URL` | No | Allowed CORS origin (default: `http://localhost:3000`) |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID for Google sign-in |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret |
| `SMTP_HOST` | No | SMTP server host |
| `SMTP_PORT` | No | SMTP port (default: 587) |
| `SMTP_USER` | No | SMTP username / email address |
| `SMTP_PASS` | No | SMTP password or app password |
| `SMTP_FROM` | No | From address for sent emails |
| `LOG_LEVEL` | No | Winston log level (default: `info`) |

### Frontend (`frontend/.env.local`)

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | **Yes** | Backend API base URL |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | No | Google OAuth client ID |

---

## API Endpoints

Base URL: `http://localhost:4000/api`

All protected routes require `Authorization: Bearer <token>` header.

### Auth

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/signup` | No | Create account |
| `POST` | `/auth/login` | No | Email/password login |
| `POST` | `/auth/google` | No | Google OAuth login |
| `GET` | `/auth/me` | Yes | Get current user |
| `POST` | `/auth/logout` | Yes | Logout (client clears token) |

### Users

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/users/me` | Yes | Get profile |
| `GET` | `/users/me/stats` | Yes | Dashboard stats |
| `PATCH` | `/users/me` | Yes | Update profile / alias / Slack webhook |
| `POST` | `/users/me/password` | Yes | Change password |
| `GET` | `/users/alias/:alias` | Yes | Lookup user by alias |

### Agents

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/agents` | Yes | List agents (paginated, filterable) |
| `GET` | `/agents/:id` | Yes | Get agent details |
| `GET` | `/agents/:id/stats` | Yes | Agent usage stats |
| `POST` | `/agents` | Yes | Create agent |
| `PATCH` | `/agents/:id` | Yes | Update agent |
| `DELETE` | `/agents/:id` | Yes | Delete agent (cascades sessions + logs) |

### Sessions

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/sessions` | Yes | List sessions (paginated, filter by status/agent) |
| `GET` | `/sessions/:id` | Yes | Get session + logs |
| `POST` | `/sessions` | Yes | Start a new session |
| `PATCH` | `/sessions/:id` | Yes | Update status / cost / tokens (triggers notifications) |
| `DELETE` | `/sessions/:id` | Yes | Delete session (must not be RUNNING) |

### Logs

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/logs` | Yes | List logs (paginated, filter by level/session) |
| `POST` | `/logs` | Yes | Create a log entry |
| `DELETE` | `/logs/bulk` | Yes | Delete logs (by age or session) |

### Notifications

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/notifications` | Yes | List notifications (supports `unreadOnly=true`) |
| `PATCH` | `/notifications/read` | Yes | Mark all or selected as read |
| `DELETE` | `/notifications/:id` | Yes | Delete a notification |

### Health

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Returns server status + version |

---

## Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials
2. Create an OAuth 2.0 Client ID (Web application)
3. Add `http://localhost:3000` to Authorized JavaScript origins
4. Copy the Client ID into:
   - `backend/.env` → `GOOGLE_CLIENT_ID`
   - `frontend/.env.local` → `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
5. In `frontend/src/app/(auth)/login/page.tsx`, replace the `handleGoogle` stub with the Google Identity Services (`gsi`) SDK call to get an `idToken`, then call `authApi.googleAuth(idToken)`

---

## Slack Webhook Setup

1. Go to [api.slack.com/apps](https://api.slack.com/apps) → Create New App → From Scratch
2. Add **Incoming Webhooks** feature → activate it
3. Click **Add New Webhook to Workspace** → choose a channel
4. Copy the webhook URL
5. In AgentHub Settings → paste the URL and enable **Slack notifications**
6. Click **Test Webhook** to verify

---

## Deployment

### Backend (Railway / Render / Fly.io)

```bash
# Set all env vars in your hosting dashboard, then:
npm run db:push     # migrate DB
npm start           # production start
```

### Frontend (Vercel)

```bash
# In Vercel dashboard:
# - Set NEXT_PUBLIC_API_URL to your deployed backend URL
# - Deploy from GitHub or run:
vercel --prod
```

### Docker (Optional)

```dockerfile
# Backend Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
RUN npx prisma generate
EXPOSE 4000
CMD ["node", "server.js"]
```

### Environment Checklist for Production

- [ ] Generate strong `JWT_SECRET` (64+ random chars)
- [ ] Set `NODE_ENV=production`
- [ ] Use a managed PostgreSQL (Supabase, Neon, RDS)
- [ ] Configure SMTP with a transactional email provider (SendGrid, Postmark)
- [ ] Set `FRONTEND_URL` to your production domain
- [ ] Enable HTTPS on all services

---

## Screenshots

> Replace with actual screenshots after running the app locally.

| Page | Screenshot |
|---|---|
| Login | `[screenshot: clean auth card with Google button]` |
| Dashboard | `[screenshot: stats cards + recent sessions]` |
| Agents | `[screenshot: agent grid with type badges]` |
| Sessions | `[screenshot: table with status/cost/duration columns]` |
| Logs | `[screenshot: terminal-style dark log viewer]` |
| Settings | `[screenshot: profile + Slack webhook config]` |

---

## Contributing

1. Fork the repo
2. Create a branch: `git checkout -b feat/your-feature`
3. Commit: `git commit -m "feat: add your feature"`
4. Push and open a PR

---