# Academic Pathway Recommendation Engine

> An intelligent web application that analyzes your professional profile and academic background to recommend the optimal academic pathway — from Certifications to Honorary Doctorates.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v3-06B6D4?logo=tailwindcss)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase)
![Vercel](https://img.shields.io/badge/Deployed-Vercel-000?logo=vercel)

---

## Features

- **Smart Recommendations** — Rule-based engine analyzing 4 dimensions of your profile to recommend one of 4 academic pathways
- **Rich Explanations** — Each recommendation includes personalized reasoning and a confidence score
- **Animated Pathway Visualization** — SVG animation showing your journey from profile to recommendation
- **Submissions Dashboard** — Public admin view with paginated table of all submissions
- **Mobile-First Design** — Fully responsive dark-mode interface with glassmorphism aesthetics
- **Production-Grade UX** — Loading states, form validation, toast notifications, empty states, custom 404

---

## Tech Stack

| Layer       | Technology                                 |
|-------------|--------------------------------------------|
| Framework   | Next.js 14 (App Router, TypeScript strict) |
| Styling     | Tailwind CSS v3 + shadcn/ui                |
| Database    | Supabase (PostgreSQL + RLS)                |
| Forms       | react-hook-form + zod                      |
| Animations  | Framer Motion                              |
| Toasts      | sonner                                     |
| Icons       | lucide-react                               |
| Fonts       | Geist Sans + Geist Mono                    |
| Deployment  | Vercel                                     |

---

## Local Setup

### Prerequisites

- Node.js 18+
- npm or pnpm
- Supabase account (free tier works)

### 1. Clone & Install

```bash
git clone https://github.com/your-username/academic-pathway-engine.git
cd academic-pathway-engine
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
```

### 3. Supabase Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in the dashboard
3. Paste and run the contents of `sql/create_submissions_table.sql`
4. Copy your project URL and anon key from **Settings → API**
5. Paste them into `.env.local`

### 3b. Resend Email (optional bonus)

1. Create an API key at [resend.com](https://resend.com)
2. Add to `.env.local`:
   - `RESEND_API_KEY` — your `re_...` key
   - `RESEND_FROM_EMAIL` — e.g. `PathwayEngine <onboarding@resend.dev>` for testing
3. **Testing note:** `onboarding@resend.dev` only delivers to the email you used to sign up for Resend. Use that address in the form to verify delivery.
4. Optional: `RESEND_ADMIN_EMAIL` — get notified when someone submits

After a successful submit, users see an **Emailed to you** badge on the result card.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in [vercel.com](https://vercel.com)
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `RESEND_API_KEY` and `RESEND_FROM_EMAIL` (optional, for email notifications)
4. Deploy

---

## Architecture Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| No authentication | Public RLS policies | Simplicity for demo; RLS still blocks UPDATE/DELETE |
| PostgreSQL ENUMs | `qualification_level`, `recommendation_type` | Type safety at DB level, stable value sets |
| Rule-based engine | Weighted scoring matrix | Deterministic, testable, no API costs, transparent |
| No email uniqueness | Users can resubmit | Supports profile exploration over time |
| snake_case DB types | No transformation layer | Honest types matching Supabase output |
| Dark-first design | Professional AI product aesthetic | Modern, accessible, reduces eye strain |

---

## AcdyOn Challenge Compliance

This project satisfies the [AcdyOn Technical Internship Challenge](https://acdyon.com) requirements:

| Requirement | Status |
|-------------|--------|
| Collect: Full Name, Email, Highest Qualification, Years of Work Experience, Current Profession, Career Goal | Done |
| Recommend: Certification Program, DBA, PhD, Honorary Doctorate | Done (rules-based engine) |
| Store submissions in Supabase with timestamp | Done |
| `/submissions` admin view (name, email, career goal, recommendation) | Done |
| No authentication required | Done |
| Deploy on Vercel | **You must deploy** (see below) |
| Mobile responsiveness | Done |
| Loading states | Done |
| Analytics (Vercel) | Done |
| Email notifications (Resend) | Done (optional — set `RESEND_API_KEY`) |
| Error handling | Done |
| Clean UI/UX | Done |

### Deliverables checklist

- [ ] **Live URL** — Deploy to Vercel and add env vars
- [ ] **GitHub Repository** — Push this folder to a dedicated repo
- [ ] **3-minute Loom walkthrough** — Architecture, stack, deployment, challenges

### Deploy to Vercel

1. Create a new GitHub repo and push only the `acdyon` folder
2. Import at [vercel.com/new](https://vercel.com/new)
3. Set environment variables (same as `.env.local`):
   - `NEXT_PUBLIC_SUPABASE_URL` — project URL only, e.g. `https://xxx.supabase.co` (no `/rest/v1`)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (optional)
4. Deploy, then enable **Web Analytics** in the Vercel project dashboard (bonus)

### Supabase setup (required)

Run `sql/create_submissions_table.sql` in **Supabase → SQL Editor** before testing submissions.

---

## License

MIT
