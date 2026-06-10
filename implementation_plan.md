# Academic Pathway Recommendation Engine — Architecture Blueprint

> **Status**: Design Complete — Awaiting Approval  
> **Author**: Senior Full-Stack Architect  
> **Date**: 2026-06-10  
> **Stack**: Next.js 14 (App Router) · TypeScript · Tailwind CSS v3 · shadcn/ui · Supabase · Vercel

---

## Table of Contents

1. [Complete File Tree](#1-complete-file-tree)
2. [Supabase Schema](#2-supabase-schema)
3. [TypeScript Type Definitions](#3-typescript-type-definitions)
4. [Recommendation Engine Logic](#4-recommendation-engine-logic)
5. [API Routes Design](#5-api-routes-design)
6. [Component Architecture](#6-component-architecture)
7. [Design System](#7-design-system)
8. [User Flow](#8-user-flow)
9. [Environment Variables](#9-environment-variables)
10. [Vercel Deployment Config](#10-vercel-deployment-config)
11. [README.md Structure](#11-readmemd-structure)

---

## 1. Complete File Tree

```
academic-pathway-engine/
├── .env.example                          # Template for environment variables
├── .env.local                            # Local env vars (gitignored)
├── .eslintrc.json                        # ESLint config — Next.js + strict TS rules
├── .gitignore                            # Standard Next.js + .env.local ignore
├── .prettierrc                           # Prettier config — semi, singleQuote, tabWidth:2
├── components.json                       # shadcn/ui configuration file
├── next.config.mjs                       # Next.js 14 config — strict mode, image domains
├── package.json                          # Dependencies + scripts
├── postcss.config.mjs                    # PostCSS config for Tailwind
├── tailwind.config.ts                    # Tailwind config — custom theme, shadcn preset
├── tsconfig.json                         # Strict TypeScript config, path aliases
├── vercel.json                           # Vercel deployment configuration
├── README.md                             # Project documentation
│
├── public/
│   ├── favicon.ico                       # App favicon
│   ├── og-image.png                      # Open Graph image for social sharing
│   └── pathway-icon.svg                  # Brand mark SVG
│
├── sql/
│   └── create_submissions_table.sql      # Full Supabase table + RLS setup script
│
├── app/
│   ├── layout.tsx                        # Root layout — fonts, metadata, Toaster, Navbar, Footer
│   ├── page.tsx                          # Landing page — Hero + PathwayForm + RecommendationCard
│   ├── loading.tsx                       # Root loading state (full-page skeleton)
│   ├── not-found.tsx                     # Custom 404 page with navigation back
│   ├── globals.css                       # Tailwind directives + CSS custom properties + animations
│   │
│   ├── submissions/
│   │   ├── page.tsx                      # Admin submissions table page (server component)
│   │   └── loading.tsx                   # Submissions page skeleton loader
│   │
│   └── api/
│       ├── submit/
│       │   └── route.ts                  # POST /api/submit — validate, recommend, persist
│       └── submissions/
│           └── route.ts                  # GET /api/submissions — paginated query
│
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx                    # Top navigation — logo, nav links, GitHub link
│   │   └── Footer.tsx                    # Minimal footer — copyright, tech credit
│   │
│   ├── form/
│   │   ├── PathwayForm.tsx               # Main 6-field form (react-hook-form + zod)
│   │   ├── FormField.tsx                 # Reusable labeled input wrapper with error display
│   │   ├── QualificationSelect.tsx       # Controlled select for highest qualification
│   │   └── SubmitButton.tsx              # Loading-state-aware submit button with spinner
│   │
│   ├── result/
│   │   ├── RecommendationCard.tsx        # Animated card: badge, reasoning, confidence bar
│   │   ├── RecommendationBadge.tsx       # Color-coded pill badge per recommendation type
│   │   ├── ConfidenceIndicator.tsx       # Animated radial/bar indicator for confidence score
│   │   └── PathwayVisualization.tsx      # SVG path animation: input → recommended outcome
│   │
│   ├── submissions/
│   │   ├── SubmissionsTable.tsx          # Full data table with header sorting
│   │   ├── SubmissionRow.tsx             # Single row — formatted data + expandable reasoning
│   │   ├── Pagination.tsx               # Page controls — prev/next + page numbers
│   │   └── EmptyState.tsx               # Illustrated empty state with CTA
│   │
│   ├── shared/
│   │   ├── PageTransition.tsx           # Framer Motion page enter/exit wrapper
│   │   └── SkeletonTable.tsx            # Table skeleton placeholder (rows × columns)
│   │
│   └── ui/                              # shadcn/ui primitives (auto-generated via CLI)
│       ├── badge.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── select.tsx
│       ├── separator.tsx
│       ├── skeleton.tsx
│       ├── table.tsx
│       ├── tooltip.tsx
│       └── sonner.tsx                   # Toaster component (sonner integration)
│
├── lib/
│   ├── supabase.ts                      # Supabase client singleton (browser + server)
│   ├── recommendation-engine.ts         # Pure function: recommendPathway(input) → result
│   └── constants.ts                     # Qualification enum values, profession categories, etc.
│
├── types/
│   └── index.ts                         # All TypeScript interfaces and type definitions
│
├── hooks/
│   ├── useSubmitForm.ts                 # Custom hook — form submission with loading/error state
│   └── useSubmissions.ts                # Custom hook — fetch paginated submissions
│
├── utils/
│   ├── cn.ts                            # clsx + tailwind-merge utility (standard shadcn)
│   ├── format-date.ts                   # Date formatting utility (Intl.DateTimeFormat)
│   └── validation.ts                    # Zod schemas: formSchema, queryParamsSchema
│
└── __tests__/                           # (Optional) test directory for future tests
    └── recommendation-engine.test.ts    # Unit tests for recommendation logic
```

> **Decision**: No `src/` directory wrapper. Next.js 14 supports root-level `app/` natively, and the project is small enough that `src/` adds unnecessary nesting.

> **Decision**: `sql/` directory at root holds the Supabase migration. This is not a managed migration tool — it's a single SQL script the developer runs manually in the Supabase SQL Editor.

---

## 2. Supabase Schema

### SQL: `sql/create_submissions_table.sql`

```sql
-- ============================================================
-- Academic Pathway Recommendation Engine — Supabase Schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- 1. Create custom ENUM types
-- Decision: Using PostgreSQL ENUMs for qualification and recommendation 
-- ensures data integrity at the DB level. The trade-off is that adding 
-- new values requires an ALTER TYPE, but the set of values here is 
-- stable and well-defined.

CREATE TYPE qualification_level AS ENUM (
  'high_school',
  'diploma',
  'bachelors',
  'masters',
  'phd',
  'dba'
);

CREATE TYPE recommendation_type AS ENUM (
  'certification',
  'dba',
  'phd',
  'honorary_doctorate'
);

-- 2. Create the submissions table
CREATE TABLE submissions (
  id                        UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name                 TEXT          NOT NULL CHECK (char_length(full_name) >= 2 AND char_length(full_name) <= 100),
  email                     TEXT          NOT NULL CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  highest_qualification     qualification_level NOT NULL,
  years_of_experience       INTEGER       NOT NULL CHECK (years_of_experience >= 0 AND years_of_experience <= 50),
  current_profession        TEXT          NOT NULL CHECK (char_length(current_profession) >= 2 AND char_length(current_profession) <= 100),
  career_goal               TEXT          NOT NULL CHECK (char_length(career_goal) >= 10 AND char_length(career_goal) <= 500),
  recommendation            recommendation_type NOT NULL,
  recommendation_reasoning  TEXT          NOT NULL CHECK (char_length(recommendation_reasoning) >= 20),
  created_at                TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- 3. Indexes
-- Index on created_at for efficient paginated queries sorted by timestamp
CREATE INDEX idx_submissions_created_at ON submissions (created_at DESC);

-- Index on email for potential duplicate lookups (not unique — users may resubmit)
CREATE INDEX idx_submissions_email ON submissions (email);

-- 4. Row Level Security (RLS)
-- Decision: RLS is enabled but policies allow public INSERT and SELECT.
-- This app has no authentication layer — RLS policies act as explicit 
-- documentation that these operations are intentionally public.
-- UPDATE and DELETE are blocked by default (no policy = denied).

ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert a new submission
CREATE POLICY "Allow public insert" ON submissions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow anyone to read all submissions
CREATE POLICY "Allow public select" ON submissions
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- No UPDATE or DELETE policies — mutations are blocked by RLS
```

> **Decision — ENUM vs TEXT for `highest_qualification`**: PostgreSQL ENUM is used because the set of qualification levels is finite, stable, and benefits from type safety. If a new qualification were ever needed, a single `ALTER TYPE qualification_level ADD VALUE 'new_value';` suffices. TEXT with a CHECK constraint was considered but provides weaker semantics and worse query-plan optimization.

> **Decision — Email uniqueness**: Email is **not** unique. Users should be able to resubmit with different goals/experience. The index on email supports lookup queries without enforcing uniqueness.

> **Decision — `career_goal` minimum 10 chars**: This ensures users provide a meaningful goal description, not just a single word. The recommendation engine needs enough signal from this field.

---

## 3. TypeScript Type Definitions

### File: `types/index.ts`

```typescript
// ============================================================
// Enum-like constants (mirroring Supabase ENUMs)
// ============================================================

export const QUALIFICATION_LEVELS = [
  'high_school',
  'diploma',
  'bachelors',
  'masters',
  'phd',
  'dba',
] as const;

export type QualificationLevel = typeof QUALIFICATION_LEVELS[number];

export const QUALIFICATION_LABELS: Record<QualificationLevel, string> = {
  high_school: 'High School',
  diploma: 'Diploma',
  bachelors: "Bachelor's Degree",
  masters: "Master's Degree",
  phd: 'PhD',
  dba: 'DBA (Doctor of Business Administration)',
};

export const RECOMMENDATION_TYPES = [
  'certification',
  'dba',
  'phd',
  'honorary_doctorate',
] as const;

export type RecommendationType = typeof RECOMMENDATION_TYPES[number];

export const RECOMMENDATION_LABELS: Record<RecommendationType, string> = {
  certification: 'Certification Program',
  dba: 'Doctor of Business Administration (DBA)',
  phd: 'PhD (Doctor of Philosophy)',
  honorary_doctorate: 'Honorary Doctorate',
};

// ============================================================
// Form & Submission Types
// ============================================================

/** Raw form input data — exactly what the user fills in */
export interface FormData {
  fullName: string;
  email: string;
  highestQualification: QualificationLevel;
  yearsOfExperience: number;
  currentProfession: string;
  careerGoal: string;
}

/** Payload sent to POST /api/submit (camelCase, matches FormData) */
export interface SubmissionPayload {
  fullName: string;
  email: string;
  highestQualification: QualificationLevel;
  yearsOfExperience: number;
  currentProfession: string;
  careerGoal: string;
}

/** What Supabase returns after INSERT — snake_case matching DB columns */
export interface SubmissionRecord {
  id: string;
  full_name: string;
  email: string;
  highest_qualification: QualificationLevel;
  years_of_experience: number;
  current_profession: string;
  career_goal: string;
  recommendation: RecommendationType;
  recommendation_reasoning: string;
  created_at: string; // ISO 8601 string from Supabase
}

// ============================================================
// Recommendation Engine Types
// ============================================================

export interface RecommendationResult {
  recommendation: RecommendationType;
  reasoning: string;
  confidence: number; // 0.0–1.0 scale
}

// ============================================================
// API Response Shapes
// ============================================================

/** Response from POST /api/submit */
export interface SubmitApiResponse {
  success: boolean;
  data?: SubmissionRecord;
  error?: string;
  validationErrors?: Record<string, string>; // field-level errors keyed by field name
}

/** Response from GET /api/submissions */
export interface SubmissionsApiResponse {
  data: SubmissionRecord[];
  count: number;       // total number of records in DB
  page: number;        // current page (1-indexed)
  totalPages: number;  // ceil(count / limit)
}

/** Generic API error shape for unexpected errors */
export interface ApiError {
  success: false;
  error: string;
  code?: string; // e.g., 'VALIDATION_ERROR', 'DB_ERROR', 'INTERNAL_ERROR'
}

// ============================================================
// Component Prop Types
// ============================================================

export interface RecommendationCardProps {
  result: RecommendationResult;
  formData: FormData;
  onReset: () => void;
}

export interface RecommendationBadgeProps {
  type: RecommendationType;
  size?: 'sm' | 'md' | 'lg';
}

export interface ConfidenceIndicatorProps {
  value: number; // 0.0–1.0
}

export interface SubmissionsTableProps {
  submissions: SubmissionRecord[];
  isLoading: boolean;
}

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export interface FormFieldProps {
  label: string;
  name: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}
```

> **Decision — `SubmissionPayload` vs `FormData`**: These are intentionally identical in shape. `SubmissionPayload` exists as a semantic alias to clarify intent at the API boundary. If the API ever needs to accept additional metadata (e.g., UTM params), `SubmissionPayload` extends without polluting the form type.

> **Decision — snake_case in `SubmissionRecord`**: Supabase returns snake_case columns. Rather than adding a transformation layer, the frontend accepts snake_case for DB records. This avoids a mapping step and keeps the type honest about what the DB returns.

---

## 4. Recommendation Engine Logic

### File: `lib/recommendation-engine.ts`

The engine is a **pure function** with no side effects, no async, no external calls. It uses a **weighted scoring matrix** across four dimensions.

### 4.1 Input Classification

Before scoring, the engine classifies raw inputs into categorical buckets:

#### Experience Tier

| Range      | Tier         | Code         |
|------------|-------------|--------------|
| 0–2 years  | Early       | `early`      |
| 3–7 years  | Mid         | `mid`        |
| 8–15 years | Senior      | `senior`     |
| 16+ years  | Executive   | `executive`  |

#### Qualification Tier

| Value          | Tier         |
|----------------|-------------|
| high_school    | `foundational` |
| diploma        | `foundational` |
| bachelors      | `graduate_ready` |
| masters        | `advanced` |
| phd            | `terminal` |
| dba            | `terminal` |

#### Career Goal Keywords → Goal Category

The `careerGoal` text field is tokenized, lowercased, and scanned for keyword matches:

| Keywords                                                        | Category         |
|-----------------------------------------------------------------|-----------------|
| `research`, `academia`, `professor`, `publish`, `thesis`, `scholarly` | `research`       |
| `leadership`, `executive`, `c-suite`, `ceo`, `director`, `manage`    | `leadership`     |
| `business`, `corporate`, `mba`, `strategy`, `consulting`, `finance`  | `business`       |
| `industry`, `technical`, `engineer`, `develop`, `skill`, `certif`    | `industry`       |
| `entrepreneur`, `startup`, `founder`, `venture`, `innovate`          | `entrepreneurship` |
| `teach`, `mentor`, `education`, `train`, `faculty`, `dean`           | `academia`       |
| `creative`, `design`, `art`, `media`, `content`, `write`            | `creative`       |
| `government`, `policy`, `public`, `civil`, `administration`          | `government`     |

**Tie-breaking**: If multiple categories match, the one with the most keyword hits wins. If still tied, priority order is: `research` > `leadership` > `business` > `academia` > `entrepreneurship` > `industry` > `creative` > `government`.

**No match fallback**: If no keywords match, category defaults to `industry`.

#### Profession Category

The `currentProfession` text is similarly scanned:

| Keywords                                                          | Category     |
|------------------------------------------------------------------|-------------|
| `engineer`, `developer`, `programmer`, `analyst`, `data`, `IT`, `tech` | `technical`  |
| `manager`, `director`, `executive`, `business`, `consult`, `finance`   | `business`   |
| `professor`, `teacher`, `researcher`, `academic`, `lecturer`, `dean`   | `academic`   |
| `designer`, `artist`, `writer`, `creative`, `media`, `market`         | `creative`   |
| `government`, `civil`, `officer`, `public`, `policy`, `military`      | `government` |
| `doctor`, `nurse`, `health`, `medical`, `pharma`, `clinical`          | `healthcare` |

**No match fallback**: `business` (most general category).

---

### 4.2 Scoring Matrix

Each pathway starts with a base score of `0`. Points are added based on input classification. The pathway with the highest score wins.

#### Certification Program Scoring

```
+30  if experienceTier === 'early'
+15  if experienceTier === 'mid'
+25  if qualificationTier === 'foundational'
+15  if qualificationTier === 'graduate_ready'
+25  if goalCategory === 'industry'
+15  if goalCategory === 'creative'
+10  if goalCategory === 'government'
+10  if professionCategory === 'technical'
+10  if professionCategory === 'creative'
-20  if experienceTier === 'executive'
-15  if qualificationTier === 'terminal'
```

#### DBA Scoring

```
+30  if experienceTier === 'senior'
+35  if experienceTier === 'executive'
+25  if goalCategory === 'business'
+25  if goalCategory === 'leadership'
+10  if goalCategory === 'entrepreneurship'
+20  if qualificationTier === 'graduate_ready'
+30  if qualificationTier === 'advanced'
+15  if professionCategory === 'business'
+10  if professionCategory === 'government'
-30  if qualificationTier === 'foundational'
-20  if experienceTier === 'early'
-15  if qualificationTier === 'terminal'
```

#### PhD Scoring

```
+35  if goalCategory === 'research'
+30  if goalCategory === 'academia'
+15  if goalCategory === 'government'
+20  if qualificationTier === 'graduate_ready'
+30  if qualificationTier === 'advanced'
+15  if experienceTier === 'mid'
+10  if experienceTier === 'senior'
+20  if professionCategory === 'academic'
+10  if professionCategory === 'technical'
+10  if professionCategory === 'healthcare'
-25  if qualificationTier === 'foundational'
-15  if qualificationTier === 'terminal'
-10  if goalCategory === 'industry'
```

#### Honorary Doctorate Scoring

```
+40  if experienceTier === 'executive'
+20  if experienceTier === 'senior'
+30  if qualificationTier === 'advanced'
+25  if qualificationTier === 'terminal'
+30  if goalCategory === 'leadership'
+25  if goalCategory === 'entrepreneurship'
+15  if goalCategory === 'academia'
+15  if professionCategory === 'business'
+10  if professionCategory === 'academic'
-40  if experienceTier === 'early'
-30  if experienceTier === 'mid'
-25  if qualificationTier === 'foundational'
```

---

### 4.3 Confidence Calculation

```
confidence = (winnerScore - runnerUpScore) / max(winnerScore, 1)
```

Clamped to `[0.3, 0.95]`:
- **< 0.3** → floor to `0.3` (even close calls should show some confidence)
- **> 0.95** → cap to `0.95` (never 100% — conveys this is a recommendation, not a verdict)

---

### 4.4 Reasoning Generation

The reasoning is constructed as a **template with dynamic segments**:

```
"Based on your profile as a [currentProfession] with [X] years of experience and a 
[qualification] background, a [Recommendation] aligns best with your goal of [careerGoal]. 
[PATHWAY_SPECIFIC_SENTENCE]. [CONFIDENCE_SENTENCE]."
```

**Pathway-specific sentences**:

| Pathway             | Template                                                                                                   |
|---------------------|-----------------------------------------------------------------------------------------------------------|
| Certification       | "A targeted certification will efficiently build the specific skills you need to advance in your field without the time commitment of a full degree program." |
| DBA                 | "The DBA program bridges your extensive professional experience with advanced business research methodology, positioning you for senior leadership and strategic roles." |
| PhD                 | "A PhD will provide the deep research training and academic credentials essential for contributing original knowledge to your field and pursuing scholarly or research-intensive careers." |
| Honorary Doctorate  | "Given your exceptional career trajectory and leadership impact, an Honorary Doctorate would formally recognize your significant contributions and elevate your platform for mentorship and institutional influence." |

**Confidence sentence**:

| Confidence     | Sentence                                                                                      |
|---------------|-----------------------------------------------------------------------------------------------|
| ≥ 0.75        | "This recommendation is a strong match for your profile."                                     |
| 0.50–0.74     | "This is a solid recommendation, though you may also want to explore adjacent pathways."       |
| 0.30–0.49     | "This recommendation edges out other options — consider discussing with an academic advisor for personalized guidance." |

---

### 4.5 Fallback Logic

If all four pathways score ≤ 0 (theoretically impossible given the matrix, but defensive):
- Default to `certification`
- Reasoning: "Based on your current profile, a Certification Program is the most accessible starting point. As you gain more experience or refine your career goals, higher-level academic pathways like a DBA, PhD, or Honorary Doctorate may become a stronger fit."
- Confidence: `0.3`

---

### 4.6 Sample Profiles → Expected Outputs

| # | Name | Qualification | Experience | Profession | Goal | Expected Result |
|---|------|--------------|------------|------------|------|----------------|
| 1 | Fresh grad | bachelors | 1 | Software Developer | "I want to get certified in cloud computing to advance my technical career in industry" | **Certification** (early + industry + technical) |
| 2 | Mid-career manager | masters | 10 | Business Consultant | "Transition to executive leadership in corporate strategy and management consulting" | **DBA** (senior + leadership/business + advanced) |
| 3 | Academic researcher | masters | 5 | University Lecturer | "Pursue original research in computational linguistics and become a tenured professor" | **PhD** (research/academia + advanced + academic) |
| 4 | Senior executive | masters | 22 | CEO of nonprofit | "Leverage my decades of social entrepreneurship to mentor the next generation of leaders" | **Honorary Doctorate** (executive + leadership/entrepreneurship + advanced) |
| 5 | Creative professional | diploma | 4 | Graphic Designer | "Build a portfolio of design skills and get recognized in the creative industry" | **Certification** (mid + foundational + creative/industry) |

---

## 5. API Routes Design

### 5.1 POST `/api/submit`

**File**: `app/api/submit/route.ts`

#### Request

```
Method:       POST
Content-Type: application/json
Body:         SubmissionPayload (see types)
```

#### Processing Pipeline

```
1. Parse JSON body
2. Validate with Zod formSchema:
   - fullName: string, min 2, max 100, trimmed
   - email: string, email format
   - highestQualification: enum of QUALIFICATION_LEVELS
   - yearsOfExperience: number, int, min 0, max 50
   - currentProfession: string, min 2, max 100, trimmed
   - careerGoal: string, min 10, max 500, trimmed
3. If validation fails → return 400 with field-level errors
4. Call recommendPathway(validatedData) → RecommendationResult
5. Transform to snake_case for Supabase INSERT:
   {
     full_name, email, highest_qualification, years_of_experience,
     current_profession, career_goal, recommendation, recommendation_reasoning
   }
6. INSERT into Supabase → get inserted record back (.select().single())
7. If DB error → return 500
8. Return 201 with success response
```

#### Response: Success (201)

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "full_name": "...",
    "email": "...",
    "highest_qualification": "masters",
    "years_of_experience": 10,
    "current_profession": "...",
    "career_goal": "...",
    "recommendation": "dba",
    "recommendation_reasoning": "Based on your profile...",
    "created_at": "2026-06-10T09:30:00.000Z"
  }
}
```

#### Response: Validation Error (400)

```json
{
  "success": false,
  "error": "Validation failed",
  "validationErrors": {
    "email": "Please enter a valid email address",
    "careerGoal": "Career goal must be at least 10 characters"
  }
}
```

#### Response: Server Error (500)

```json
{
  "success": false,
  "error": "Failed to save submission. Please try again.",
  "code": "DB_ERROR"
}
```

#### Duplicate Email Handling

> **Decision**: No duplicate rejection. Users can submit multiple times with the same email. Each submission is independent. Rationale: A user may want to explore different career goals or update their profile over time.

---

### 5.2 GET `/api/submissions`

**File**: `app/api/submissions/route.ts`

#### Request

```
Method:       GET
Query Params:
  - page:  integer, default 1, min 1
  - limit: integer, default 10, min 1, max 100
  - sort:  string, default 'created_at:desc'
           Format: 'column:direction' where direction is 'asc' or 'desc'
           Allowed columns: 'created_at' (only sortable column for now)
```

#### Processing Pipeline

```
1. Parse and validate query params with Zod queryParamsSchema
2. Calculate offset: (page - 1) * limit
3. Query Supabase:
   - .from('submissions')
   - .select('*', { count: 'exact' })
   - .order(column, { ascending: direction === 'asc' })
   - .range(offset, offset + limit - 1)
4. If DB error → return 500
5. Calculate totalPages = Math.ceil(count / limit)
6. Return 200
```

#### Response: Success (200)

```json
{
  "data": [ /* array of SubmissionRecord */ ],
  "count": 47,
  "page": 2,
  "totalPages": 5
}
```

#### Response: Invalid Params (400)

```json
{
  "success": false,
  "error": "Invalid query parameters",
  "validationErrors": {
    "page": "Page must be a positive integer"
  }
}
```

---

## 6. Component Architecture

### 6.1 Page Components

#### `app/layout.tsx` — Root Layout

```
Props: { children: React.ReactNode }
Responsibilities:
  - Import and configure Geist Sans + Geist Mono fonts via next/font/google
  - Set <html lang="en" className="dark"> (dark mode by default)
  - Render: <Navbar /> → {children} → <Footer />
  - Mount <Toaster /> (sonner) at root level
  - Define metadata: title, description, og:image, viewport
```

#### `app/page.tsx` — Landing Page (Client Component)

```
State:
  - formData: FormData | null
  - result: RecommendationResult | null
  - submissionRecord: SubmissionRecord | null
  - isSubmitting: boolean

Sections:
  1. <Hero />: inline section (not a separate component — too simple)
     - h1: "Discover Your Academic Pathway"
     - p: Subtext about AI-powered recommendations
     - CTA button: smooth scroll to #form-section
  2. <PathwayForm /> with onSubmit callback
  3. {result && <RecommendationCard />} with Framer Motion AnimatePresence

Behavior:
  - On form submit: POST to /api/submit → set result + record → smooth scroll to card
  - On "Submit Another": clear state, scroll to form, focus first field
```

#### `app/submissions/page.tsx` — Submissions Page (Client Component)

```
State:
  - submissions: SubmissionRecord[]
  - isLoading: boolean
  - page: number
  - totalPages: number
  - count: number

Behavior:
  - On mount: fetch GET /api/submissions?page=1
  - On page change: fetch with new page param
  - Loading: show <SkeletonTable />
  - Empty: show <EmptyState />
  - Data: show <SubmissionsTable /> + <Pagination />
```

#### `app/not-found.tsx` — 404 Page

```
Static component:
  - Large "404" display with subtle gradient text
  - "Page not found" message
  - "Go Home" button linking to /
  - Framer Motion fade-in animation
```

---

### 6.2 Layout Components

#### `components/layout/Navbar.tsx`

```
Props: none (reads current pathname via usePathname)
Renders:
  - Left: Pathway icon SVG + "PathwayEngine" text logo (link to /)
  - Right: 
    - "View Submissions" link (highlighted when on /submissions)
    - GitHub icon link (opens in new tab)
  - Mobile: same layout, no hamburger needed (only 2 nav items)
  - Sticky: fixed top, backdrop-blur-xl, border-bottom
  - Height: h-16 (64px)
```

#### `components/layout/Footer.tsx`

```
Props: none
Renders:
  - Centered text: "Built with Next.js, Supabase & Intelligence"
  - Year: dynamically rendered
  - Minimal: py-6, border-top, text-secondary
```

---

### 6.3 Form Components

#### `components/form/PathwayForm.tsx`

```
Props: {
  onSubmitSuccess: (result: RecommendationResult, record: SubmissionRecord) => void;
  isSubmitting: boolean;
  setIsSubmitting: (v: boolean) => void;
}

Internal:
  - useForm<FormData> with zodResolver(formSchema)
  - 6 fields in a 2-column grid (mobile: single column):
    Row 1: Full Name (text input) | Email (email input)
    Row 2: Highest Qualification (select) | Years of Experience (number input)
    Row 3: Current Profession (text input) | Career Goal (textarea, spans full width on row 4)
    Row 4: Career Goal textarea (full width)
  - Each field wrapped in <FormField> for consistent label + error display
  - Submit button at bottom right

Behavior:
  - Client-side validation on blur + on submit
  - On valid submit: call POST /api/submit
    - Success: toast.success("Recommendation generated!"), call onSubmitSuccess
    - Error: toast.error(message), show field errors if validation
  - During submit: disable all fields, show loading on button
```

#### `components/form/FormField.tsx`

```
Props: FormFieldProps (see types)
Renders:
  - <Label> with required asterisk if required
  - {children} (the actual input/select)
  - {error && <p className="text-red-400 text-sm mt-1">{error}</p>}
  - Framer Motion: error message slides in with AnimatePresence
```

#### `components/form/QualificationSelect.tsx`

```
Props: {
  value: QualificationLevel;
  onChange: (value: QualificationLevel) => void;
  error?: string;
}
Renders:
  - shadcn <Select> with placeholder "Select your highest qualification"
  - Options mapped from QUALIFICATION_LABELS
  - Controlled component (value + onChange from react-hook-form Controller)
```

#### `components/form/SubmitButton.tsx`

```
Props: {
  isLoading: boolean;
  disabled?: boolean;
}
Renders:
  - shadcn <Button> type="submit", full width on mobile, auto on desktop
  - Loading state: <Loader2 className="animate-spin" /> + "Analyzing your profile..."
  - Default state: <Sparkles /> + "Get My Recommendation"
  - Framer Motion: subtle scale on hover (1.02), press (0.98)
```

---

### 6.4 Result Components

#### `components/result/RecommendationCard.tsx`

```
Props: RecommendationCardProps (see types)
Renders:
  - shadcn <Card> with glass morphism effect (bg-surface/50 backdrop-blur)
  - Framer Motion: slides up + fades in from below (y: 40 → 0, opacity: 0 → 1)
  - Layout:
    Top: <RecommendationBadge type={result.recommendation} size="lg" />
    Middle: <h3> with RECOMMENDATION_LABELS[type]
    Below: <p> reasoning text
    Right/Bottom: <ConfidenceIndicator value={result.confidence} />
    Bottom: <PathwayVisualization /> (animated SVG)
    Footer: "Submit Another" ghost button → calls onReset
  - Ref for smooth scroll target (id="recommendation-result")
```

#### `components/result/RecommendationBadge.tsx`

```
Props: RecommendationBadgeProps (see types)
Renders:
  - shadcn <Badge> with dynamic color based on type:
    certification → bg-blue-500/20 text-blue-400 border-blue-500/30
    dba          → bg-purple-500/20 text-purple-400 border-purple-500/30
    phd          → bg-cyan-500/20 text-cyan-400 border-cyan-500/30
    honorary_doctorate → bg-amber-500/20 text-amber-400 border-amber-500/30
  - Icon per type:
    certification → Award icon
    dba          → Briefcase icon
    phd          → GraduationCap icon
    honorary_doctorate → Crown icon
  - Size variants: sm (text-xs px-2), md (text-sm px-3), lg (text-base px-4)
```

#### `components/result/ConfidenceIndicator.tsx`

```
Props: ConfidenceIndicatorProps (see types)
Renders:
  - Circular radial progress indicator (SVG)
  - Center text: percentage (e.g., "82%")
  - Label below: "Match Confidence"
  - Color transitions: 
    < 0.5 → amber
    0.5–0.75 → indigo
    > 0.75 → emerald
  - Framer Motion: animate strokeDashoffset from 0 to target over 1.5s
```

#### `components/result/PathwayVisualization.tsx`

```
Props: {
  recommendation: RecommendationType;
  isVisible: boolean;
}
Renders:
  - SVG container (width: 100%, height: 120px)
  - Starting node: "Your Profile" (left)
  - Ending node: recommendation label (right), color-coded
  - Connecting path: curved SVG <path> with animated stroke
  - Framer Motion: pathLength 0→1 animation over 2s with easeInOut
  - Decorative dots along the path that appear sequentially
```

---

### 6.5 Submissions Components

#### `components/submissions/SubmissionsTable.tsx`

```
Props: SubmissionsTableProps (see types)
Renders:
  - shadcn <Table> with columns:
    | Name | Email | Career Goal | Recommendation | Submitted |
  - Each row: <SubmissionRow />
  - Header: "Submissions" count badge, e.g., "Submissions (47)"
  - Career Goal column: truncated to 60 chars with tooltip for full text
  - Recommendation column: <RecommendationBadge size="sm" />
  - Timestamp column: formatted via format-date utility, Geist Mono font
  - Row click: opens <Dialog> with full submission details + reasoning
```

#### `components/submissions/SubmissionRow.tsx`

```
Props: {
  submission: SubmissionRecord;
  onExpand: (submission: SubmissionRecord) => void;
}
Renders:
  - <TableRow> with hover effect (bg-surface hover:bg-border/50)
  - Columns mapped from submission fields
  - Click handler → onExpand (opens detail dialog)
  - Framer Motion: staggered fade-in for each row (delay = index * 0.05s)
```

#### `components/submissions/Pagination.tsx`

```
Props: PaginationProps (see types)
Renders:
  - Layout: [← Prev] [1] [2] [3] [...] [5] [Next →]
  - Show max 5 page buttons with ellipsis for gaps
  - Prev/Next disabled at boundaries
  - Current page highlighted with primary bg
  - Compact on mobile: just [← Prev] [Page X of Y] [Next →]
```

#### `components/submissions/EmptyState.tsx`

```
Props: none
Renders:
  - Centered card with:
    - Large FileQuestion icon (lucide-react), muted
    - "No submissions yet" heading
    - "Be the first to discover your academic pathway" subtext
    - CTA button: "Get Started" → links to /
  - Framer Motion: gentle bounce animation on the icon
```

---

### 6.6 Shared Components

#### `components/shared/PageTransition.tsx`

```
Props: { children: React.ReactNode }
Renders:
  - Framer Motion <motion.div> wrapper
  - Enter: opacity 0→1, y 20→0 (duration: 0.4s, ease: easeOut)
  - Exit: opacity 1→0, y 0→-10 (duration: 0.2s)
```

#### `components/shared/SkeletonTable.tsx`

```
Props: { rows?: number; columns?: number }  (defaults: 5, 5)
Renders:
  - shadcn <Table> structure with <Skeleton> cells
  - Matching the SubmissionsTable layout exactly
  - Pulsing animation via Skeleton's default behavior
```

---

## 7. Design System

### 7.1 Color Palette

Defined as CSS custom properties in `globals.css` and mapped in `tailwind.config.ts`:

| Token              | Hex       | HSL                | Usage                              |
|--------------------|-----------|--------------------|------------------------------------|
| `--background`     | `#0A0A0F` | `240 20% 4%`      | Page background                    |
| `--surface`        | `#13131A` | `240 16% 8%`      | Card, modal, navbar backgrounds    |
| `--surface-hover`  | `#1A1A24` | `240 16% 12%`     | Interactive surface hover          |
| `--border`         | `#1E1E2E` | `240 22% 15%`     | Dividers, card borders             |
| `--border-hover`   | `#2A2A3E` | `240 20% 20%`     | Border on focus/hover              |
| `--primary`        | `#6366F1` | `239 84% 67%`     | Buttons, links, active states      |
| `--primary-hover`  | `#4F46E5` | `239 84% 59%`     | Button hover                       |
| `--primary-muted`  | `#6366F1/20` | —               | Primary bg tints                   |
| `--accent`         | `#A78BFA` | `263 85% 76%`     | Highlights, decorative elements    |
| `--success`        | `#10B981` | `160 84% 39%`     | Success toast, confidence high     |
| `--warning`        | `#F59E0B` | `38 92% 50%`      | Warnings, confidence low           |
| `--destructive`    | `#EF4444` | `0 84% 60%`       | Errors, validation messages        |
| `--text-primary`   | `#F8FAFC` | `210 40% 98%`     | Headings, body text                |
| `--text-secondary` | `#94A3B8` | `215 16% 62%`     | Subdued text, labels, meta         |
| `--text-muted`     | `#64748B` | `215 16% 47%`     | Placeholder text, disabled         |

#### Badge Colors by Recommendation Type

| Type                | Background          | Text          | Border              |
|---------------------|--------------------|--------------|--------------------|
| Certification       | `#3B82F6/20`       | `#60A5FA`    | `#3B82F6/30`       |
| DBA                 | `#8B5CF6/20`       | `#A78BFA`    | `#8B5CF6/30`       |
| PhD                 | `#06B6D4/20`       | `#22D3EE`    | `#06B6D4/30`       |
| Honorary Doctorate  | `#F59E0B/20`       | `#FBBF24`    | `#F59E0B/30`       |

### 7.2 Typography

```css
/* Font Stack */
--font-sans:  'Geist Sans', system-ui, -apple-system, sans-serif;
--font-mono:  'Geist Mono', 'SF Mono', 'Cascadia Code', monospace;
```

| Scale   | Size  | Weight | Tracking     | Usage                          |
|---------|-------|--------|-------------|-------------------------------|
| `5xl`   | 48px  | 700    | `-0.02em`  | Hero heading                   |
| `4xl`   | 36px  | 700    | `-0.02em`  | Section headings               |
| `3xl`   | 30px  | 700    | `-0.01em`  | Card titles                    |
| `2xl`   | 24px  | 600    | `-0.01em`  | Subsection headings            |
| `xl`    | 20px  | 600    | `normal`   | Large body                     |
| `lg`    | 18px  | 500    | `normal`   | Emphasized body                |
| `base`  | 16px  | 400    | `normal`   | Default body text              |
| `sm`    | 14px  | 400    | `normal`   | Labels, meta text              |
| `xs`    | 12px  | 400    | `0.02em`   | Captions, badges               |
| `mono`  | 14px  | 400    | `0.01em`   | Timestamps, IDs (Geist Mono)  |

### 7.3 Spacing & Layout

```
Page max-width:       1200px (mx-auto)
Content padding:      px-4 (mobile), px-6 (sm), px-8 (md+)
Section spacing:      py-16 (mobile), py-24 (desktop)
Card padding:         p-6 (mobile), p-8 (desktop)
Card border-radius:   rounded-xl (12px)
Button border-radius: rounded-lg (8px)
Input border-radius:  rounded-lg (8px)
Navbar height:        h-16 (64px)
Footer height:        auto, py-6
```

### 7.4 Breakpoints (Tailwind defaults)

```
sm:  640px   (landscape phones)
md:  768px   (tablets)
lg:  1024px  (small laptops)
xl:  1280px  (desktops)
```

### 7.5 Animations (Framer Motion Variants)

```typescript
// Page enter
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } }
};

// Card reveal (recommendation)
const cardVariants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: { 
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
  }
};

// Staggered list (table rows)
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const staggerItem = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0 }
};

// Button hover
const buttonHover = { scale: 1.02 };
const buttonTap = { scale: 0.98 };
```

### 7.6 Glassmorphism Card Style

```css
.glass-card {
  background: rgba(19, 19, 26, 0.6);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(30, 30, 46, 0.5);
  box-shadow: 
    0 0 0 1px rgba(99, 102, 241, 0.05),
    0 4px 24px rgba(0, 0, 0, 0.3);
}
```

### 7.7 Signature Element: Pathway Visualization

The animated SVG consists of:
1. **Start node** (circle, 12px radius, text-secondary stroke)
2. **Curved path** (cubic bezier, 3px stroke, gradient from text-secondary to recommendation color)
3. **Animated dots** (4 circles along the path, appear sequentially with 0.3s delay each)
4. **End node** (circle, 16px radius, filled with recommendation badge color, pulse animation)
5. **Labels**: "Your Profile" under start, recommendation name under end

Animation sequence:
- 0.0s–0.5s: Start node fades in
- 0.3s–1.8s: Path draws (pathLength 0→1)
- 1.0s–2.0s: Dots appear along path with stagger
- 1.5s–2.0s: End node scales in (0→1) with spring physics
- 2.0s+: End node has subtle pulse (scale 1↔1.05, loop)

---

## 8. User Flow

### 8.1 Complete Journey Map

```mermaid
graph TD
    A["🌐 User visits /"] --> B["Hero Section loads with animation"]
    B --> C["User scrolls to form OR clicks CTA"]
    C --> D["PathwayForm is visible, all 6 fields empty"]
    D --> E{"User fills fields"}
    E -->|"Blur on field"| F["Real-time validation fires"]
    F -->|"Error"| G["Field-level error appears with slide animation"]
    F -->|"Valid"| H["Error clears, green check appears"]
    E -->|"Click Submit"| I{"All fields valid?"}
    I -->|"No"| J["All errors shown, first error field focused"]
    I -->|"Yes"| K["Button shows spinner: 'Analyzing your profile...'"]
    K --> L["Form fields disabled, API call to POST /api/submit"]
    L -->|"Success"| M["Toast: 'Recommendation generated!'"]
    M --> N["Smooth scroll to RecommendationCard"]
    N --> O["Card animates in: badge, title, reasoning, confidence"]
    O --> P["PathwayVisualization SVG draws"]
    P --> Q["User reads result"]
    Q -->|"'Submit Another'"| R["State resets, scroll to form, focus first field"]
    L -->|"Error"| S["Toast: error message, form re-enabled"]
    S --> D
```

### 8.2 Submissions Page Flow

```mermaid
graph TD
    A["🌐 User visits /submissions"] --> B["SkeletonTable renders instantly"]
    B --> C["GET /api/submissions?page=1 fires"]
    C -->|"Data returned"| D{"Any submissions?"}
    D -->|"Yes"| E["Table renders with staggered row animation"]
    D -->|"No"| F["EmptyState component with CTA to /"]
    E --> G["User clicks a row"]
    G --> H["Dialog opens with full submission details + reasoning"]
    H --> I["User closes dialog"]
    E --> J["User clicks page 2"]
    J --> K["Skeleton briefly shows, new data loads"]
    C -->|"Error"| L["Toast: 'Failed to load submissions', retry button"]
```

### 8.3 404 Flow

```
User visits /anything-invalid → not-found.tsx renders → fade-in animation → "Go Home" button → navigates to /
```

---

## 9. Environment Variables

### `.env.local` (gitignored)

```bash
# Supabase — Project URL from Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co

# Supabase — Anonymous public key from Settings → API → anon key
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### `.env.example` (committed to repo)

```bash
# ============================================================
# Academic Pathway Recommendation Engine — Environment Variables
# ============================================================
# Copy this file to .env.local and fill in your Supabase credentials.
# Get these from: Supabase Dashboard → Settings → API
# ============================================================

# Supabase project URL (e.g., https://abcdefghijk.supabase.co)
NEXT_PUBLIC_SUPABASE_URL=

# Supabase anonymous/public API key (safe to expose in browser)
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

> **Decision — Only 2 env vars**: The anon key is safe for client-side use because RLS policies control access. No service role key is needed since we don't perform any privileged operations.

> **Decision — `NEXT_PUBLIC_` prefix**: Both vars need to be accessible in the browser (Supabase client runs client-side for direct DB queries on the submissions page). The API routes also use these vars server-side.

---

## 10. Vercel Deployment Config

### `vercel.json`

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "nextjs",
  "regions": ["iad1"],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "camera=(), microphone=(), geolocation=()"
        },
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co"
        }
      ]
    }
  ]
}
```

> **Decision — `iad1` region**: US East (Ashburn) provides the lowest average latency to Supabase's default AWS region and is the most common Vercel deployment region. If the Supabase project is in a different region, this should be changed to co-locate.

> **Decision — CSP `unsafe-inline` for scripts**: Next.js requires inline scripts for hydration. A strict nonce-based CSP is possible but requires middleware complexity beyond the scope of this project.

### Vercel Environment Variables

In the Vercel dashboard (Settings → Environment Variables), add:

| Variable                         | Environment | Value                              |
|----------------------------------|-------------|-------------------------------------|
| `NEXT_PUBLIC_SUPABASE_URL`       | All         | `https://your-project.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | All         | `eyJ...`                           |

---

## 11. README.md Structure

```markdown
# 🎓 Academic Pathway Recommendation Engine

> An intelligent web application that analyzes your professional profile and 
> academic background to recommend the optimal academic pathway — from 
> Certifications to Honorary Doctorates.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v3-06B6D4?logo=tailwindcss)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase)
![Vercel](https://img.shields.io/badge/Deployed-Vercel-000?logo=vercel)

🔗 **Live Demo**: [your-deployment-url.vercel.app](https://your-deployment-url.vercel.app)

---

## ✨ Features

- **Smart Recommendations** — Rule-based engine analyzing 4 dimensions 
  of your profile to recommend one of 4 academic pathways
- **Rich Explanations** — Each recommendation includes personalized 
  reasoning and a confidence score
- **Animated Pathway Visualization** — SVG animation showing your 
  journey from profile to recommendation
- **Submissions Dashboard** — Public admin view with sortable, 
  paginated table of all submissions
- **Mobile-First Design** — Fully responsive dark-mode interface 
  with glassmorphism aesthetics
- **Production-Grade UX** — Loading states, form validation, toast 
  notifications, empty states, custom 404

---

## 🛠 Tech Stack

| Layer        | Technology                                    |
|-------------|----------------------------------------------|
| Framework   | Next.js 14 (App Router, TypeScript strict)    |
| Styling     | Tailwind CSS v3 + shadcn/ui                  |
| Database    | Supabase (PostgreSQL + RLS)                   |
| Forms       | react-hook-form + zod                         |
| Animations  | Framer Motion                                 |
| Toasts      | sonner                                        |
| Icons       | lucide-react                                  |
| Fonts       | Geist Sans + Geist Mono                       |
| Deployment  | Vercel                                        |

---

## 🚀 Local Setup

### Prerequisites
- Node.js 18+ 
- npm or pnpm
- Supabase account (free tier works)

### 1. Clone & Install

\```bash
git clone https://github.com/your-username/academic-pathway-engine.git
cd academic-pathway-engine
npm install
\```

### 2. Environment Setup

\```bash
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
\```

### 3. Supabase Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in the dashboard
3. Paste and run the contents of `sql/create_submissions_table.sql`
4. Copy your project URL and anon key from **Settings → API**
5. Paste them into `.env.local`

### 4. Run Development Server

\```bash
npm run dev
\```

Open [http://localhost:3000](http://localhost:3000).

---

## 🌐 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in [vercel.com](https://vercel.com)
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy ✅

---

## 🏗 Architecture Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| No authentication | Public RLS policies | Simplicity for demo; RLS still blocks UPDATE/DELETE |
| PostgreSQL ENUMs | `qualification_level`, `recommendation_type` | Type safety at DB level, stable value sets |
| Rule-based engine | Weighted scoring matrix | Deterministic, testable, no API costs, transparent |
| No email uniqueness | Users can resubmit | Supports profile exploration over time |
| snake_case DB types | No transformation layer | Honest types matching Supabase output |
| Dark-first design | Professional AI product aesthetic | Modern, accessible, reduces eye strain |

---

## 📸 Screenshots

> _Screenshots will be added after implementation_

| Landing Page | Recommendation Result | Submissions Dashboard |
|:---:|:---:|:---:|
| _screenshot_ | _screenshot_ | _screenshot_ |

---

## 📄 License

MIT
```

---

## Architecture Decisions Summary

| # | Decision | Choice | Rationale |
|---|----------|--------|-----------|
| 1 | Directory structure | No `src/` wrapper | Project is small; `app/` at root is cleaner for Next.js 14 |
| 2 | Recommendation engine | Pure function, no AI API | Zero cost, deterministic, testable, no rate limits |
| 3 | Database enums | PostgreSQL ENUM types | Stronger constraints than CHECK + TEXT, better query semantics |
| 4 | Email handling | Non-unique, indexed | Users may explore multiple career goals over time |
| 5 | RLS policies | Public INSERT + SELECT, no UPDATE/DELETE | No auth needed; destructive ops blocked by default |
| 6 | API validation | Zod on both client and server | Single schema definition reused across boundaries |
| 7 | DB record types | snake_case matching Supabase | Avoids error-prone camelCase transformation layer |
| 8 | Dark mode | Default and only mode | Matches professional AI product aesthetic; simpler than dual-mode |
| 9 | Form layout | Single page, no wizard/stepper | Only 6 fields — a wizard would add friction without value |
| 10 | Pathway visualization | SVG with Framer Motion | Lightweight, no canvas/WebGL overhead, works on all devices |
| 11 | Pagination | Server-side via Supabase `.range()` | Correct for growing dataset; client-side would break at scale |
| 12 | Font loading | `next/font/google` | Automatic optimization, no FOUT, self-hosted at build |
| 13 | Component library | shadcn/ui (copy-paste, not package) | Full control, no version lock-in, tree-shakes perfectly |
| 14 | Toast library | sonner via shadcn integration | Already integrated, beautiful defaults, supports dark mode |
| 15 | State management | Local state + custom hooks | No global store needed; only 2 pages with simple state |
