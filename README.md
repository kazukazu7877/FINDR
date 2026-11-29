<p align="center">
  <img src="docs/social-preview.png" alt="FINDR — Campus Lost & Found Intelligence" width="720" />
</p>

<h1 align="center">FINDR</h1>
<h3 align="center">Campus Lost &amp; Found Intelligence</h3>

<p align="center">
  <strong>Helping lost belongings find their way back.</strong>
</p>

<p align="center">
  <a href="https://findr-topaz.vercel.app"><img src="https://img.shields.io/badge/Live_App-findr--topaz.vercel.app-286B65?style=flat-square&logo=vercel&logoColor=white" alt="Live App" /></a>
  <img src="https://img.shields.io/badge/Next.js-16.4-black?style=flat-square&logo=nextdotjs" alt="Next.js 16.4" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Google_Gemini-AI_Matching-4285F4?style=flat-square&logo=google&logoColor=white" alt="Google Gemini" />
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL_%26_Storage-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
</p>

---

FINDR is an AI-powered campus lost-and-found platform that connects students who have lost belongings with students who have found them. Using multimodal AI matching, human verification and intelligent report tracking, FINDR makes the recovery process more organised, transparent and reliable.

> [!NOTE]
> FINDR is a live application deployed at [findr-topaz.vercel.app](https://findr-topaz.vercel.app). The platform is designed for real campus use with Supabase PostgreSQL as its production database and Google Gemini for AI-powered matching.

---

## Table of Contents

- [What FINDR Does](#what-findr-does)
- [Application Preview](#application-preview)
- [Core Capabilities](#core-capabilities)
- [The 65–25–10 Matching Engine](#the-652510-matching-engine)
- [User and Staff Workflows](#user-and-staff-workflows)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Supervisor Bootstrap](#supervisor-bootstrap)
- [Deployment](#deployment)
- [Contributing & Security](#contributing--security)

---

## What FINDR Does

Campus lost-and-found systems typically rely on physical bulletin boards, word of mouth, or basic spreadsheet logs. Items go unrecovered because finders and losers rarely cross paths, descriptions are vague, and there is no structured way to verify ownership.

FINDR solves this by providing:

- **Structured reporting** — students submit detailed lost or found reports with categories, locations, images and distinguishing attributes.
- **AI-powered matching** — Google Gemini extracts visual attributes and generates multimodal embeddings. A composite similarity engine automatically ranks potential matches.
- **Human verification** — staff members review AI-suggested matches, verify ownership claims, and confirm handovers.
- **Privacy protection** — contact details and secret distinguishing information are locked until staff confirm a match.
- **Transparent tracking** — every report has a visible status lifecycle from submission through resolution.

---

## Application Preview

### Desktop

<p align="center">
  <img src="docs/screenshots/landing-page.png" alt="Landing Page" width="720" /><br />
  <em>Landing page with convergence animation and registration</em>
</p>

<details>
<summary><strong>User Dashboard</strong></summary>
<p align="center">
  <img src="docs/screenshots/user-dashboard.png" alt="User Dashboard" width="720" /><br />
  <em>Dashboard with report statistics, active reports, and quick actions</em>
</p>
</details>

<details>
<summary><strong>Report Lost Item</strong></summary>
<p align="center">
  <img src="docs/screenshots/report-lost.png" alt="Report Lost" width="720" /><br />
  <em>Structured lost-item form with category, location, brand, colour and image upload</em>
</p>
</details>

<details>
<summary><strong>Browse Campus Reports</strong></summary>
<p align="center">
  <img src="docs/screenshots/browse-reports.png" alt="Browse Reports" width="720" /><br />
  <em>Searchable report listings with category and location filters</em>
</p>
</details>

<details>
<summary><strong>Report Tracker</strong></summary>
<p align="center">
  <img src="docs/screenshots/report-tracker.png" alt="Report Tracker" width="720" /><br />
  <em>Personal report history with status tracking</em>
</p>
</details>

<details>
<summary><strong>Staff Overview</strong></summary>
<p align="center">
  <img src="docs/screenshots/staff-overview.png" alt="Staff Overview" width="720" /><br />
  <em>Administrative dashboard with pending reports, matches, and claim queues</em>
</p>
</details>

<details>
<summary><strong>AI Match Review</strong></summary>
<p align="center">
  <img src="docs/screenshots/ai-match-review.png" alt="AI Match Review" width="720" /><br />
  <em>Side-by-side match comparison with 65–25–10 score breakdown</em>
</p>
</details>

<details>
<summary><strong>Ownership Claims</strong></summary>
<p align="center">
  <img src="docs/screenshots/ownership-claims.png" alt="Ownership Claims" width="720" /><br />
  <em>Claim verification queue for staff review</em>
</p>
</details>

<details>
<summary><strong>Manual Matching</strong></summary>
<p align="center">
  <img src="docs/screenshots/manual-matching.png" alt="Manual Matching" width="720" /><br />
  <em>Staff-initiated manual matching for items without strong AI matches</em>
</p>
</details>

<details>
<summary><strong>Notifications</strong></summary>
<p align="center">
  <img src="docs/screenshots/notifications.png" alt="Notifications" width="720" /><br />
  <em>In-app notification centre with match updates, claim decisions, and system messages</em>
</p>
</details>

### Mobile

The interface is fully responsive across phone and tablet viewports.

<p align="center">
  <img src="docs/screenshots/mobile-landing.png" alt="Mobile Landing" width="200" />&nbsp;&nbsp;
  <img src="docs/screenshots/mobile-dashboard.png" alt="Mobile Dashboard" width="200" />&nbsp;&nbsp;
  <img src="docs/screenshots/mobile-report-lost.png" alt="Mobile Report Lost" width="200" />&nbsp;&nbsp;
  <img src="docs/screenshots/mobile-match-review.png" alt="Mobile Match Review" width="200" />
</p>

---

## Core Capabilities

### For Students

| Capability | Description |
|---|---|
| **Report Lost Items** | Submit structured reports with title, description, category, campus location, brand, colour, distinguishing secret and image upload. |
| **Report Found Items** | Log found items with the same structured attributes. The finder's identity is protected until a match is confirmed. |
| **Browse Campus Reports** | Search and filter all public reports by category, location and date. Personal contact details are hidden. |
| **Track My Reports** | View personal report history with real-time status tracking through the report lifecycle. |
| **Claim Ownership** | Submit ownership claims on found items with identifying details and evidence. Claims are reviewed by staff. |
| **Notifications** | Receive in-app notifications for match discoveries, claim decisions, and status changes. |

### For Staff and Supervisors

| Capability | Description |
|---|---|
| **Dashboard Overview** | See pending reports, unreviewed matches and open claims at a glance. |
| **AI Match Review** | Review AI-ranked potential matches with the full 65–25–10 score breakdown, side-by-side report comparison, and similarity explanation. |
| **Verify & Confirm** | Approve or dismiss AI matches, add review notes, and confirm handovers. |
| **Ownership Claims** | Review student ownership claims, request additional evidence, approve or reject. |
| **Manual Matching** | Manually pair lost and found reports when the AI engine does not produce a match. |
| **Contact Disclosure** | Confirmed matches unlock protected contact details so both parties can coordinate recovery. |

### Privacy and Security

- **Distinctive secrets** — reporters can record private identifying details (scratches, stickers, serial numbers) that are hidden from public view and only accessible to staff during verification.
- **Contact protection** — phone numbers, emails and personal details are never exposed through public report listings or the Browse Reports page.
- **Role-based access** — API routes independently validate user roles. Frontend mode switches cannot grant staff privileges.
- **Row Level Security** — Supabase RLS policies enforce data access at the database level.

---

## The 65–25–10 Matching Engine

FINDR uses a composite similarity engine that combines three independent signals to rank potential matches between lost and found reports.

### Weight Distribution

| Component | Weight | Signal Source |
|---|---|---|
| **Multimodal Embedding Similarity** | 65% | Cosine similarity of 768-dimensional vectors generated by `gemini-embedding-2`, encoding both text descriptions and uploaded images into a joint embedding space. |
| **Structured Visual Attributes** | 25% | Weighted overlap of AI-extracted attributes: colour (weight 3.0), brand/logo (weight 3.0), material (weight 2.0), and distinctive features (weight 2.0). Extracted by `gemini-3.8-flash`. |
| **Campus Location Context** | 10% | Token-based Jaccard similarity of campus location strings, with substring containment boosting and stopword filtering for terms like "building", "floor", "room". |

### Dynamic Weight Renormalisation

When a signal component is unavailable (no image uploaded, attributes not extractable, or location unspecified), the engine **dynamically renormalises** the remaining weights so they sum to 100%:

| Available Signals | Embedding | Attribute | Location |
|---|---|---|---|
| All three | 65% | 25% | 10% |
| Embedding + Attribute only | 72.2% | 27.8% | — |
| Embedding + Location only | 86.7% | — | 13.3% |
| Attribute + Location only | — | 71.4% | 28.6% |
| Embedding only | 100% | — | — |

> [!TIP]
> The renormalisation formula is: `effectiveWeight = baseWeight / sumOfAvailableBaseWeights`. This ensures the final score is always between 0 and 1, regardless of which signals are present.

### How Matching Works

```mermaid
flowchart TD
    A["New Report Submitted"] --> B["Gemini 3.8 Flash: Extract Visual Attributes"]
    B --> C["Gemini Embedding 2: Generate 768-dim Vector"]
    C --> D["Retrieve Opposite-Type Reports from Database"]
    D --> E["For Each Candidate Report"]
    E --> F["Compute Cosine Similarity of Embeddings"]
    E --> G["Compare Structured Attributes"]
    E --> H["Compare Location Tokens"]
    F --> I["Apply 65-25-10 Weights with Renormalisation"]
    G --> I
    H --> I
    I --> J{"Score >= 30% Threshold?"}
    J -->|Yes| K["Create Match Record for Staff Review"]
    J -->|No| L["Discard — Below Threshold"]
    K --> M["Staff Reviews Match in Dashboard"]
    M --> N{"Confirm or Dismiss?"}
    N -->|Confirm| O["Unlock Contact Details — Notify Both Parties"]
    N -->|Dismiss| P["Archive with Review Notes"]
```

### Attribute Comparison Detail

The structured attribute comparison evaluates four sub-dimensions, each with its own internal weight:

- **Colour** (weight 3.0) — Jaccard set similarity of extracted colour lists (e.g., `{black, silver}` vs `{black, grey}`).
- **Brand / Logo** (weight 3.0) — Exact or substring match of brand identifiers.
- **Material** (weight 2.0) — Exact or substring match of material descriptions.
- **Distinctive Features** (weight 2.0) — Tokenised Jaccard similarity of distinctive feature descriptions, with stopword filtering.

The sub-dimension scores are combined as a weighted average over whichever attributes are available, mirroring the top-level renormalisation approach.

---

## User and Staff Workflows

### Student Journey

```
1. Register  →  Complete profile (name, email, phone, year, branch, section)
2. Report    →  Submit a lost or found item with structured details and images
3. Browse    →  Search campus reports to spot potential matches
4. Claim     →  Submit an ownership claim with identifying evidence
5. Track     →  Monitor report status from "Active" through "Resolved"
6. Notify    →  Receive alerts when matches are found or claims are decided
7. Recover   →  Contact details are unlocked after staff confirmation
```

### Staff Journey

```
1. Authenticate  →  Enter staff credentials to access Staff Mode
2. Overview      →  Review dashboard with pending items across all queues
3. AI Matches    →  Inspect AI-ranked matches with score breakdown
4. Verify        →  Compare report details side-by-side, check attributes
5. Decide        →  Confirm match (unlocks contact) or dismiss with notes
6. Claims        →  Review student ownership claims and evidence
7. Adjudicate    →  Approve, reject, or request more information
8. Manual Match  →  Pair reports manually when AI does not find a match
9. Audit         →  Every action is logged with actor, timestamp and notes
```

### System Flow

```mermaid
flowchart LR
    subgraph Students
        S1["Report Lost Item"]
        S2["Report Found Item"]
        S3["Submit Ownership Claim"]
    end

    subgraph AI Engine
        AI1["Gemini Attribute Extraction"]
        AI2["Gemini Embedding Generation"]
        AI3["65-25-10 Composite Scoring"]
    end

    subgraph Staff Review
        SR1["Match Review Queue"]
        SR2["Claim Verification"]
        SR3["Manual Matching"]
    end

    subgraph Resolution
        R1["Contact Disclosure"]
        R2["Notify Both Parties"]
        R3["Mark Resolved"]
    end

    S1 --> AI1
    S2 --> AI1
    AI1 --> AI2
    AI2 --> AI3
    AI3 --> SR1
    S3 --> SR2
    SR1 -->|Confirm| R1
    SR1 -->|Dismiss| SR3
    SR2 -->|Approve| R1
    SR3 -->|Match Found| R1
    R1 --> R2
    R2 --> R3
```

---

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Framework** | [Next.js 16.4](https://nextjs.org) (App Router) | Server and client rendering, API routes, file-based routing |
| **Language** | [TypeScript 5](https://typescriptlang.org) | Type-safe application code |
| **UI** | [React 19](https://react.dev) | Component architecture |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com) | Utility-first styling with custom design tokens |
| **Icons** | [Lucide React](https://lucide.dev) | Consistent icon system |
| **AI — Generation** | [Google Gemini 3.8 Flash](https://ai.google.dev) | Visual attribute extraction from images and text |
| **AI — Embeddings** | [Gemini Embedding 2](https://ai.google.dev) | 768-dimensional multimodal embeddings for similarity search |
| **Database** | [Supabase PostgreSQL](https://supabase.com) | Relational data with Row Level Security |
| **File Storage** | [Supabase Storage](https://supabase.com/storage) | Private bucket for uploaded item images |
| **Auth** | Supabase Auth + Role RBAC | Email/password authentication via Supabase Auth with `public.users` role checks (`student`, `staff`, `supervisor`) |
| **Email** | [Resend](https://resend.com) *(optional)* | Transactional email notifications (in-memory outbox fallback when unconfigured) |
| **SMS** | [Twilio](https://twilio.com) *(optional)* | SMS notifications (in-memory outbox fallback when unconfigured) |
| **Deployment** | [Vercel](https://vercel.com) | Serverless hosting with automatic deployments from GitHub |

### Implementation Status

| Feature Area | Status | Notes |
|---|---|---|
| **Authentication & Profiles** | Implemented | Registration, login, profile updates, and staff/supervisor role verification via Supabase Auth and `public.users` |
| **Lost & Found Reporting** | Implemented | Structured forms with custom location text, distinctive secrets, image upload, and receipt IDs |
| **Browse & Report Tracker** | Implemented | Category/location/keyword filters with public PII masking and visual status lifecycle |
| **65–25–10 Matching Engine** | Implemented | Weighted composite scoring with dynamic renormalisation and match explanation generation |
| **Staff Review & Manual Matching** | Implemented | Match approval/dismissal, manual pairing, claim adjudication, and audit logging |
| **Private Image Proxy** | Implemented | Streams images from the private `findr-images` bucket via `/api/storage/[...path]` |
| **In-App Notifications** | Implemented | Persisted in Supabase `notifications` table across 25 notification catalogue templates |
| **Gemini AI Extraction & Embeddings** | Dependent on Config | Uses `GEMINI_API_KEY`; degrades gracefully to attribute/location matching if key is missing or quota/auth fails |
| **Email & SMS Gateways** | Dependent on Config | Optional `RESEND_API_KEY` and `TWILIO_*` credentials; records delivery attempts in `notification_deliveries` and local outbox |

### Architecture

```mermaid
flowchart TB
    subgraph Client ["Browser (React 19)"]
        UI["Next.js App Router Pages"]
        Nav["Navbar with Mode Switching"]
        Modals["Auth / Profile / Claim Modals"]
    end

    subgraph Server ["Next.js API Routes"]
        AuthAPI["/api/auth/*"]
        ReportsAPI["/api/reports"]
        MatchesAPI["/api/matches"]
        ClaimsAPI["/api/claims"]
        NotifAPI["/api/notifications"]
        StorageProxy["/api/storage/*"]
    end

    subgraph Services ["Server-Side Libraries"]
        GeminiAI["Gemini AI Client"]
        MatchEngine["65-25-10 Engine"]
        NotifService["Notification Service"]
    end

    subgraph External ["External Services"]
        Supabase["Supabase PostgreSQL + Storage"]
        Gemini["Google Gemini API"]
        Resend["Resend Email"]
        Twilio["Twilio SMS"]
    end

    UI --> AuthAPI
    UI --> ReportsAPI
    UI --> MatchesAPI
    UI --> ClaimsAPI
    UI --> NotifAPI
    UI --> StorageProxy

    ReportsAPI --> GeminiAI
    MatchesAPI --> MatchEngine
    GeminiAI --> Gemini
    MatchEngine --> GeminiAI

    AuthAPI --> Supabase
    ReportsAPI --> Supabase
    MatchesAPI --> Supabase
    ClaimsAPI --> Supabase
    NotifAPI --> Supabase
    StorageProxy --> Supabase

    NotifService --> Resend
    NotifService --> Twilio
    NotifService --> Supabase
```

---

## Project Structure

```
findr/
├── docs/
│   ├── screenshots/              # Application screenshots for documentation
│   └── social-preview.png        # GitHub social preview image (1280×640)
├── public/
│   ├── favicon.ico               # Multi-resolution favicon (16×16, 32×32, 48×48)
│   ├── favicon-16x16.png         # Browser tab icon (16×16)
│   ├── favicon-32x32.png         # Browser tab icon (32×32)
│   ├── favicon-48x48.png         # Desktop shortcut icon (48×48)
│   ├── icon-192.png              # PWA icon (192×192)
│   ├── icon-512.png              # PWA icon (512×512)
│   └── apple-touch-icon.png      # iOS home screen icon (180×180)
├── scripts/
│   └── bootstrap-supervisor.mjs  # CLI to create the first supervisor account
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/        # POST — email/password login via Supabase Auth
│   │   │   │   ├── profile/      # GET/PUT — user profile management
│   │   │   │   ├── register/     # POST — new user registration
│   │   │   │   └── staff/        # POST — staff mode authentication
│   │   │   ├── claims/           # GET/POST — ownership claim management
│   │   │   ├── matches/          # GET/POST/PATCH — AI match lifecycle
│   │   │   ├── notifications/    # GET/PATCH — in-app notification system
│   │   │   ├── reports/          # GET/POST — lost/found report CRUD
│   │   │   ├── storage/[...path] # GET — secure image proxy for private bucket
│   │   │   └── test-notifications/ # GET — notification catalogue and provider status
│   │   ├── globals.css           # Tailwind directives and design tokens
│   │   ├── layout.tsx            # Root layout with metadata and favicon config
│   │   ├── manifest.ts           # PWA web manifest
│   │   └── page.tsx              # Landing page (single-page application)
│   ├── components/
│   │   ├── home/                 # Landing page sections
│   │   │   ├── LandingHero.tsx   # Hero with convergence animation
│   │   │   ├── HowItWorksSection.tsx
│   │   │   ├── WhyFindrSection.tsx
│   │   │   └── FaqSection.tsx
│   │   ├── modals/               # Full-screen modal dialogs
│   │   │   ├── AuthModal.tsx     # Login and registration
│   │   │   ├── ClaimModal.tsx    # Ownership claim submission
│   │   │   └── ProfileModal.tsx  # Profile editing
│   │   ├── navigation/
│   │   │   └── Navbar.tsx        # Main navigation with User/Staff mode switching
│   │   ├── status/
│   │   │   └── ReportStatusTracker.tsx  # Report lifecycle visualisation
│   │   └── ui/                   # Shared UI components
│   ├── lib/
│   │   ├── ai/
│   │   │   └── gemini.ts         # Gemini API client (attribute extraction + embeddings)
│   │   ├── db/
│   │   │   └── queries.ts        # Supabase database query functions
│   │   ├── matching/
│   │   │   └── engine.ts         # 65-25-10 composite similarity engine
│   │   ├── notifications/
│   │   │   ├── catalogue.ts      # 25 notification templates (match, claim, status, system)
│   │   │   ├── outbox.ts         # Email (Resend) and SMS (Twilio) delivery
│   │   │   └── service.ts        # Notification orchestration and channel routing
│   │   ├── storage/
│   │   │   └── supabase.ts       # Supabase Storage client for image uploads
│   │   ├── supabase/
│   │   │   ├── admin.ts          # Service-role Supabase client
│   │   │   └── client.ts         # Browser Supabase client
│   │   └── utils/
│   │       └── image.ts          # Image URL resolution and proxy routing
│   └── types/
│       └── database.ts           # TypeScript type definitions for all entities
├── supabase/
│   └── migrations/               # SQL migration files
├── .env.example                  # Environment variable template
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

---

## Getting Started

### Prerequisites

- **Node.js** 18.17 or later
- **npm** 9 or later
- A **Supabase** project (free tier works)
- A **Google Gemini API** key (for AI matching)

### Installation

```bash
# Clone the repository
git clone https://github.com/kazukazu7877/FINDR.git
cd FINDR

# Install dependencies
npm install
```

### Configuration

Copy the environment template and fill in your credentials:

```bash
cp .env.example .env.local
```

See [Environment Variables](#environment-variables) for details on each variable.

### Development

```bash
# Start the development server
npm run dev

# Run ESLint
npm run lint

# Run TypeScript type check
npx tsc --noEmit

# Production build
npm run build

# Start the production server
npm start
```

The development server runs at [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

Create a `.env.local` file from `.env.example`. The following variables are used:

### Required

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key for AI attribute extraction and embedding generation. Server-side only. |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL (e.g., `https://xxxxx.supabase.co`). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous/public API key for client-side access. |
| `SUPABASE_URL` | Supabase project URL for server-side operations. |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key for administrative database operations. |
| `SUPABASE_STORAGE_BUCKET` | Name of the Supabase Storage bucket for item images (default: `findr-images`). |
| `DATABASE_URL` | PostgreSQL connection string for schema migrations. |

### Optional

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_APP_URL` | Public application URL for links in notifications. |
| `GENERATION_MODEL` | Gemini model for attribute extraction (default: `gemini-3.8-flash`). |
| `EMBEDDING_MODEL` | Gemini model for embeddings (default: `gemini-embedding-2`). |
| `RESEND_API_KEY` | Resend API key for transactional email notifications. |
| `NOTIFICATION_FROM_EMAIL` | Sender address for email notifications. |
| `TWILIO_ACCOUNT_SID` | Twilio account SID for SMS notifications. |
| `TWILIO_AUTH_TOKEN` | Twilio auth token. |
| `TWILIO_PHONE_NUMBER` | Twilio sender phone number. |

> [!IMPORTANT]
> Never commit `.env.local` or any file containing real API keys. The `.gitignore` already excludes `.env`, `.env.local`, and `.env.*.local`.

---

## Supervisor Bootstrap

The first supervisor account is created using a CLI script. This account has full administrative permissions including staff management.

```bash
npm run bootstrap -- supervisor@example.com password123 "Campus Admin"
```

This creates or updates the Supabase Auth user and grants the `supervisor` role in `public.users`. Additional staff or supervisor roles can be assigned directly in the `public.users` table or by re-running the bootstrap command.

---

## Deployment

FINDR is configured for deployment on **Vercel** with a **Supabase** backend.

### Vercel Setup

1. **Import repository** — connect the GitHub repository in the [Vercel Dashboard](https://vercel.com/dashboard).
2. **Set environment variables** — add all required variables from the table above in the Vercel project settings.
3. **Deploy** — Vercel automatically builds and deploys on every push to `main`.

### Supabase Setup

1. **Create a project** at [supabase.com](https://supabase.com).
2. **Run migrations** — apply the SQL files in `supabase/migrations/` through the Supabase SQL Editor or CLI.
3. **Create a storage bucket** — create a private bucket named `findr-images` in Supabase Storage.
4. **Configure RLS** — ensure Row Level Security policies are enabled on all tables.

### Gemini API Setup

1. **Get an API key** from the [Google AI Studio](https://aistudio.google.com/apikey).
2. **Set the key** as `GEMINI_API_KEY` in your environment variables.
3. The application uses `gemini-3.8-flash` for attribute extraction and `gemini-embedding-2` for 768-dimensional multimodal embeddings.

---

## Design

FINDR uses a warm, professional colour palette:

| Token | Hex | Usage |
|---|---|---|
| Warm Ivory | `#F7F7F2` | Primary background |
| Deep Teal | `#286B65` | Accent colour, buttons, navigation |
| Soft Sage | `#EEF4F0` | Card backgrounds, secondary surfaces |
| Deep Charcoal | `#263331` | Primary text |
| Warm Accent | `#B57E24` | Highlights and status indicators |

---

## Contributing & Security

- Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for development setup, code quality checks, and pull request conventions.
- To report a security issue privately, follow [SECURITY.md](SECURITY.md).

## License

No licence has been selected for this project yet. All rights are reserved by the repository owner until a licence is added.

---

<p align="center">
  Built with care for campus communities.
</p>
