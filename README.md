# eKapitan

**Your barangay, a tap away.** eKapitan is a web platform that lets residents request barangay documents, report concerns, book the court, schedule hall visits, and send free print jobs from their phone, while giving barangay staff one place to process requests, verify residents, and track community trends.

It is a BSCS thesis system (Laguna College, San Pablo City) built for a single-barangay pilot in **Barangay Sto. Angel, San Pablo City, Laguna**. When configured with Supabase credentials, all accounts, records, uploads, and live updates persist in PostgreSQL; without credentials, the app falls back to an in-memory demo mode for local previews.

> New to the project? Read [`docs/PRODUCT.md`](docs/PRODUCT.md) (who it's for and the product rules), then [`docs/DESIGN.md`](docs/DESIGN.md) before touching any screen.

---

## What's in it

| Who | What they can do |
|---|---|
| **Everyone** (landing page) | Learn what eKapitan does, switch between English and Filipino, sign in, sign up, install as a PWA, or continue as a guest. |
| **Guests** (no account) | Report a concern and track it, track any request by its reference number (or `/track/<ref>`), read announcements, view barangay officials, verify a printed document via QR code/camera scanner or verification code (`/verify/<code>`), and ask **Kap** (Ka-Barangay AI). |
| **Residents** | Request documents (clearance, residency, indigency, business clearance, first-time jobseeker, good moral), file complaints/incidents (with live emergency detection), send free print jobs, reserve the covered court, book hall visits, follow every request in one tracker, receive notifications, and manage profile/security/display settings. |
| **Admins** | Overview dashboard with insights and notifications, prioritized document request queue, AI-screened complaint inbox with suggested official assignment & substitutes, printing/court/hall-visit queues, resident & household registry with Jaro-Winkler duplicate detection & merge, account verification review, eligibility program matching, trends & 30-day demand forecasting, officials/services/announcements/chatbot management, printable CSV/HTML reports, and audit logs. |
| **Super admins** | Everything admins do, plus **Users & permissions**: add staff accounts, generate single-use invite links, and set granular access areas per staff member. |

Built for senior citizens on budget Android phones: 16px body text, a **Large text** switch and **Dark mode**, bilingual **English / Filipino** UI, touch targets of at least 44px, WCAG 2.1 AA contrast, offline status banner, and PWA installability.

---

## Quick start

**You need:** [Node.js](https://nodejs.org) 20 or newer (npm comes with it).

```bash
git clone https://github.com/xtpen/e-Kapitan.git
cd e-Kapitan
npm run install:all
```

Start the backend and frontend in separate terminals:

```bash
npm run dev:backend     # API on http://localhost:3000
npm run dev:frontend    # app on http://localhost:5173
```

Open **http://localhost:5173**. Vite proxies `/api` requests to the backend, so keep both running.

### 1. Supabase (database, auth & storage)

Create `frontend/.env.local` from `frontend/.env.example`:

```bash
cp frontend/.env.example frontend/.env.local
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor. Full setup and super-admin bootstrapping instructions are in [`supabase/DATABASE_FIXES.md`](supabase/DATABASE_FIXES.md).

Without these keys, the app runs in **demo mode** (sample data in browser memory, guest mode only; during `npm run dev`, use **Account → Developer** to switch roles for testing).

### 2. Ka-Barangay AI & Report Screening (optional Gemini key)

Ask Kap works even without a Gemini key by answering from Supabase services, announcements, officials, and staff Chatbot Knowledge via TF-IDF retrieval (`backend/retrieval.ts`). To enable Gemini responses and AI report urgency screening, get a free key at [aistudio.google.com](https://aistudio.google.com) and create `backend/.env`:

```bash
cp backend/.env.example backend/.env    # PowerShell: Copy-Item backend/.env.example backend/.env
```

```env
GEMINI_API_KEY="your-key-here"
```

**Keep secrets out of git:** never commit `.env` or `.env.local` files. In production hosting, set environment variables in the host's dashboard. Optional backend variables (`GEMINI_MODELS`, `ASK_LIMIT_PER_MINUTE`, `SCREEN_LIMIT_PER_MINUTE`, `TRUST_PROXY`, `CORS_ORIGINS`, `PORT`) are documented in [`backend/.env.example`](backend/.env.example).

---

## Scripts

Run these from the project root:

| Command | What it does |
|---|---|
| `npm run install:all` | Installs frontend and backend packages. |
| `npm run dev:frontend` | Starts the Vite dev server with hot reload on port 5173. |
| `npm run dev:backend` | Starts the Express API with `tsx` on port 3000. |
| `npm run typecheck` | Type-checks both frontend and backend (`tsc --noEmit`). |
| `npm test` | Runs all frontend and backend Vitest suites. |
| `npm run build` | Builds `frontend/dist` (Vite) and `backend/dist` (esbuild). |
| `npm start` | Runs the built backend, which also serves `frontend/dist`. Run `npm run build` first. |

### Production build

```bash
npm run build
npm start               # app and API together on http://localhost:3000
```

One Node process serves the built SPA (immutable caching on `/assets/*`, `no-cache` on root shell/SW files) and all `/api/*` routes.

---

## Tech stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, Motion, lucide-react, `qrcode` |
| **Backend** | Node.js, Express 4, `@google/genai` (Gemini), dotenv, esbuild |
| **Database** | Supabase (PostgreSQL, Auth, Storage, Realtime, Row-Level Security, SQL RPCs/triggers) |
| **Testing** | Vitest, Testing Library, jsdom |
| **Design** | Custom token-based design system (`frontend/src/index.css`, `components/ui`), Inter + Poppins |

---

## Architecture overview

- **Role-based shells & code splitting:** `App.tsx` renders `ResidentShell` for guests/residents and lazy-loads `AppShell` for admins/super admins, `LandingPage`/`AuthDialog` for unauthenticated visitors, and every screen chunk on demand (`vite.config.ts`) so residents on mobile never download admin or landing code.
- **Data & live sync:** `context/BarangayContext.tsx` coordinates state with `frontend/src/lib/db/*` (Supabase queries, private storage uploads, Realtime subscriptions, and offline-safe optimistic updates with rollback).
- **Document verification:** Issued documents are hashed with SHA-256 (`lib/docHash.ts` + SQL trigger) and printed with a scannable QR code (`?verify=CODE&h=HASH`). Residents and third parties can verify documents using their phone camera or the in-app QR scanner.
- **Backend API (`backend/server.ts`):**
  - `POST /api/ai-assistant` — TF-IDF retrieval (`backend/retrieval.ts`) + PII masking (`backend/mask.ts`) + Gemini with automatic model failover and local KB fallback.
  - `POST /api/screen-report` — Keyword + Gemini urgency/category screening (`backend/screening.ts`) with PII masking.
  - `GET /api/health` — Readiness check reporting server status and Supabase knowledge availability.
  - Baseline security headers, optional `CORS_ORIGINS` allowlist, bounded per-IP rate limiting, and JSON error handling.

---

## Project structure

```
e-Kapitan/
├── docs/                       Product brief, design system, open questions, thesis context
├── supabase/
│   ├── schema.sql              Full idempotent PostgreSQL schema (tables, RLS, triggers, RPCs, indexes)
│   ├── migrations/             Incremental SQL migrations (002–017)
│   ├── seed/                   Demo public data & resident seed SQL
│   └── DATABASE_FIXES.md       Supabase setup, RLS notes, and first super-admin guide
├── frontend/
│   ├── public/                 PWA manifest, icons, OG image, service worker (sw.js)
│   ├── src/
│   │   ├── App.tsx             Role → shell, deep links, tab routing, lazy-loaded screens
│   │   ├── config/             barangay.ts (barangay/city/province/phone/emergency), brand.ts
│   │   ├── context/            BarangayContext.tsx, PreferencesContext.tsx
│   │   ├── data/               reference.ts (puroks, categories), mockData.ts, devData.ts
│   │   ├── i18n/               Bilingual EN/FIL translator and Filipino dictionaries (fil/*.ts)
│   │   ├── lib/                Supabase client, db/* modules, docHash, duplicates, eligibility, priority, screening, assignment, trends
│   │   └── components/
│   │       ├── ui/             Design-system primitives (Button, Card, Field, DataTable, Calendar, …)
│   │       ├── layout/         AppShell, ResidentShell, ErrorBoundary, OfflineBanner, skeletons, toasts
│   │       ├── auth/           LandingPage, AuthDialog, StaffJoinPage, HeroCollage
│   │       ├── guest/          GuestHome, GuestTrack, GuestAccount, LockedView
│   │       ├── legal/          Privacy Policy, Terms, Data Privacy Notice
│   │       ├── resident/       Resident portal screens
│   │       ├── admin/          Admin portal screens & report builder
│   │       ├── shared/         OfficialsDirectory, KaBarangayAI, DocumentVerification, OfficialDocumentTemplate
│   │       └── official/       Public announcements viewer
│   └── vite.config.ts          Dev proxy & route/area manualChunks
├── backend/
│   ├── server.ts               Express API, security headers, rate limiting, static SPA host
│   ├── knowledge.ts            Supabase knowledge loader, prompt builder, local fallback
│   ├── retrieval.ts            TF-IDF Taglish/English document retrieval
│   ├── screening.ts            Incident report urgency/category screening
│   ├── mask.ts                 PII masking (mobile numbers & emails) before AI calls
│   └── .env.example            Backend environment variable template
└── package.json                Root scripts for frontend + backend
```

---

## Working on the codebase

- **Design first:** Follow [`docs/DESIGN.md`](docs/DESIGN.md) — use semantic token classes (`bg-navy`, `text-ink`, `text-muted`, …) and primitives from `components/ui`. Avoid raw hex values, gradients, or one-off components.
- **Adding a screen:** Place it in `frontend/src/components/<area>/`, register it in `App.tsx` with `lazyNamed(...)`, and add its tab `case`.
- **Barangay constants:** Keep barangay name, city, province, phone, and emergency number in `frontend/src/config/barangay.ts`, and puroks/categories in `frontend/src/data/reference.ts`.
- **Before opening a PR:** Run `npm run typecheck`, `npm test`, and `npm run build`, and verify mobile layout at 390px width.

---

## Remaining items before production launch

1. **External credentials & auth hardening:** Connect SMS/Email delivery provider keys (e.g., Semaphore/Resend), add CAPTCHA (Cloudflare Turnstile or hCaptcha) to public signup/report forms, and enable Supabase **Confirm email**.
2. **Barangay Sto. Angel official data:** Fill in the confirmed barangay hall phone/hotline in `frontend/src/config/barangay.ts`, official purok names in `frontend/src/data/reference.ts`, official barangay & city seals, DPO contact details, and confirmed fees/hours/court slots.

See [`docs/REDESIGN_NOTES.md`](docs/REDESIGN_NOTES.md) for the full list of open barangay confirmations.

---

## Documentation

| Document | Read it for |
|---|---|
| [`docs/PRODUCT.md`](docs/PRODUCT.md) | Users, purpose, product rules |
| [`docs/DESIGN.md`](docs/DESIGN.md) | Design system: tokens, components, layouts, motion, accessibility |
| [`docs/RESIDENT_UX_BRIEF.md`](docs/RESIDENT_UX_BRIEF.md) | Resident UX principles and mobile patterns |
| [`docs/REDESIGN_NOTES.md`](docs/REDESIGN_NOTES.md) | Open questions, placeholders, and barangay confirmations |
| [`docs/project-context.md`](docs/project-context.md) | Thesis background and scope |
| [`supabase/DATABASE_FIXES.md`](supabase/DATABASE_FIXES.md) | Database setup, RLS architecture, and super-admin bootstrapping |
