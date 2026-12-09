# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**LazyCv** is an AI-powered interview preparation tool. Users upload their resume (PDF) and/or write a self-description, paste a job description, and get a report: a requirement-by-requirement match score, technical and behavioral questions, skill gaps and a day-by-day plan. On top of that report sit seven features:

1. **Defend your CV** — a mock interviewer asks about one resume line, follows up up to 3 times, scores how well it holds up and suggests a rewrite.
2. **Proof-linked tailoring** — every line of the tailored resume carries the sentence from the original resume it came from; lines that can't be traced (or invent numbers) are flagged and left out of the PDF until the user confirms them.
3. **Explainable match score + what-if** — the score is computed in code from the requirement checklist (must = 3, nice = 1; met = 1, partial = 0.5); ticking "I'll learn this" shows the new score and rebuilds the plan.
4. **Gap-to-proof GitHub projects** — a weekend project brief for a missing skill, checked against the user's public GitHub repo, then added to the resume.
5. **Gap radar** — skills missing across all of the user's reports, ranked by how often they block them and how many points they'd add.
6. **Recruiter skim view** — renders page one of the PDF and shows which keywords and achievements land in the top third.
7. **Story bank** — reusable STAR stories (pulled from the resume or built in a short guided chat) that behavioral answers are written from.

AI calls go to **Claude** through the Anthropic SDK (`@anthropic-ai/sdk`).

## Development Commands

### Backend (run from `Backend/`)
```bash
npm install   # after pulling: the AI SDK changed
npm run dev   # nodemon (auto-reload)
npm start     # plain node
```

### Frontend (run from `Frontend/`)
```bash
npm run dev   # Vite dev server at http://localhost:5173
npm run build # Production build
npm run lint  # ESLint
```

Both servers must run simultaneously. The frontend reads the API base URL from `VITE_API_URL` (default `https://lazycv.onrender.com`; set `VITE_API_URL=http://localhost:3000` for local work).

## Environment Variables

Backend requires a `.env` file at `Backend/.env` (see `.env.example`):
```
MONGO_URI=<MongoDB connection string>
JWT_SECRET=<secret for JWT signing>
ANTHROPIC_API_KEY=<Claude API key>      # required for every AI feature
ANTHROPIC_MODEL=claude-haiku-5-5        # optional override
CLIENT_ORIGINS=http://localhost:5173    # optional CORS allow-list
GITHUB_TOKEN=<token>                    # optional, raises GitHub API rate limit
PORT=3000                               # optional, defaults to 3000
```
Without `ANTHROPIC_API_KEY` the server still starts; AI endpoints answer 503.

## Architecture

### Backend (`Backend/src/`)

- **`src/app.js`** — middleware (CORS allow-list, cookie-parser, JSON, upload errors) and routers: `/api/auth`, `/api/interview`, `/api/stories`
- **`src/services/llm.service.js`** — the only file that talks to Claude. `generateStructured({schema, prompt})` uses `client.messages.parse` with `zodOutputFormat` (structured outputs) and checks `stop_reason`. Model `claude-haiku-5-5` unless `ANTHROPIC_MODEL` is set. Don't pass `temperature`/`top_p`/`budget_tokens`: Claude 5-family models reject them.
- **`src/services/ai.service.js`** — report, plan rebuild, behavioral answers from stories
- **`src/services/resume.service.js`** — tailored resume with per-line source tracing (`utils/evidence.js`)
- **`src/services/practice.service.js`**, **`proofProject.service.js`**, **`story.service.js`** — features 1, 4, 7
- **`src/services/pdf.service.js`** — Puppeteer PDF and the skim render (`renderSkim`)
- **`src/utils/scoring.js`** — the match score (never ask the AI for a number); **`utils/insights.js`** — gap radar; **`utils/skim.js`** — skim analysis
- **`src/models/`** — `User`, `InterViewReport` (now with `requirements`, `tailoredResume`, `plannedRequirementIds`), `Story`, `PracticeSession`, `ProofProject`, `Blacklist`, `Otp`
- **`src/controllers/helpers.js`** — `loadOwnedReport` (every per-report route checks the owner), `sendError`

**Interview routes** (`/api/interview`, all private): `POST /`, `GET /`, `GET /insights`, `GET|DELETE /report/:id`, `GET /pdf/:id`, `PUT /:id/planned`, `POST /:id/plan`, `POST /:id/behavioral`, `GET|POST /:id/resume`, `PATCH /:id/resume/lines/:lineId`, `GET /:id/skim`, `GET|POST /:id/practice`, `POST /practice/:sessionId/answer|apply`, `GET|POST /:id/proof`, `POST /proof/:projectId/verify|add`, `DELETE /proof/:projectId`.
**Story routes** (`/api/stories`): `GET /`, `POST /`, `PUT|DELETE /:id`, `POST /extract`, `POST /guide`.

Auth uses JWT in an HTTP-only cookie (or `Authorization: Bearer`). Logout blacklists the token.

### Frontend (`Frontend/src/`)

- **`styles/`** — design tokens and shared components (`_tokens.scss`, `_base.scss`); `Style.scss` imports them
- **`components/`** — `AppShell` (top bar), `ScoreRing`, `Empty`, `Spinner`; buttons, fields, cards and pills are CSS classes in `styles/_base.scss`
- **`features/auth/`** — login, register (with email OTP), `Protected`
- **`features/landing/`** — public landing page
- **`features/interview/`** — dashboard (new-report form, gap radar, report list) and the report page with tabs in `components/tabs/` (Match, Questions, Prep plan, Tailored resume, Defend your CV, Proof projects, Recruiter skim)
- **`features/stories/`** — story bank page
- **`services/api.js`** — one axios instance (cookie + Bearer token) and `errorMessage()`; feature APIs in `features/*/services/*.api.js`
- Icons: `lucide-react`
- **`ui/`** — the shared UI kit: `Tabs` (sliding indicator), `Skeleton`, `FeedbackProvider` (toasts and the confirm dialog; use `useToast()` and `useConfirm()` from `ui/feedback-context.js`, never `window.confirm`), `ThemeToggle`, `TopProgress`, and hooks (`useCountUp`, `useInView`, `useScrolled`, `useStuck`)
- **Routing** — `app.routes.jsx` lazy-loads every page except the landing page; signed-in pages are children of one `Protected` + `AppShell` layout route, so the top bar stays put. Links use `viewTransition` for page transitions. Report tabs are lazy too and preload on hover.
- **Theme** — light and dark tokens in `styles/_theme.scss`; `data-theme` on `<html>` overrides the system setting. Respect `prefers-reduced-motion` for any new animation.

## Deployment

- **Render** — `render.yaml` is a Blueprint for both services: `lazycv-api` (Node, `Backend/`) and `lazycv-app` (static site, `Frontend/dist`, SPA rewrite). The app gets the API's host through `VITE_API_URL`. Secrets (`MONGO_URI`, `ANTHROPIC_API_KEY`, email, `GITHUB_TOKEN`) are entered in Render, never committed.
- **Vercel** — `Frontend/vercel.json` works for the frontend alone (set `VITE_API_URL` to the API's URL in the Vercel project).

### Key conventions
- Resume upload is `multipart/form-data` with field `"resume"`, PDF only, 3 MB.
- Every AI output is validated by a zod schema; numbers the user sees (match score, what-if, radar) are computed in code.
- Resume lines that aren't traced to the user's own text never reach the PDF unless the user confirms them.

<!-- mulch:start -->
## Project Expertise (Mulch)
<!-- mulch-onboard-v:1 -->

This project uses [Mulch](https://github.com/jayminwest/mulch) for structured expertise management.

**At the start of every session**, run:
```bash
mulch prime
```

This injects project-specific conventions, patterns, decisions, and other learnings into your context.
Use `mulch prime --files src/foo.ts` to load only records relevant to specific files.

**Before completing your task**, review your work for insights worth preserving — conventions discovered,
patterns applied, failures encountered, or decisions made — and record them:
```bash
mulch record <domain> --type <convention|pattern|failure|decision|reference|guide> --description "..."
```

Link evidence when available: `--evidence-commit <sha>`, `--evidence-bead <id>`

Run `mulch status` to check domain health and entry counts.
Run `mulch --help` for full usage.
Mulch write commands use file locking and atomic writes — multiple agents can safely record to the same domain concurrently.

### Before You Finish

1. Discover what to record:
   ```bash
   mulch learn
   ```
2. Store insights from this work session:
   ```bash
   mulch record <domain> --type <convention|pattern|failure|decision|reference|guide> --description "..."
   ```
3. Validate and commit:
   ```bash
   mulch sync
   ```
<!-- mulch:end -->
