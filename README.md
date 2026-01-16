# Freelance Wellness Coaching Platform

A 10-min/day "Desk Pain Reset" micro-program for remote workers with a free 3-day triage, progress tracking, and optional paid async coach video feedback—no signup required to try.

## Features

- **Free Triage Assessment**: 3-5 minute assessment to understand pain patterns
- **3-Day Free Trial**: Start immediately with targeted 10-minute routines
- **Progress Tracking**: Track pain scores and improvements over time
- **Full 6-Week Program**: Unlock with one-time purchase
- **Async Video Check-ins**: Submit videos for coach feedback
- **Cohort Community**: Connect with others on the same journey

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth (Email/Password)
- **Payments**: Stripe Checkout (one-time payments)
- **Storage**: Supabase Storage (video uploads)
- **Deployment**: Vercel

## File Structure

```
app/
  layout.tsx                    # Root layout with AuthProvider
  page.tsx                      # Landing page
  try/page.tsx                  # Try it now flow
  triage/page.tsx               # Triage assessment
  results/page.tsx              # Triage results
  program/page.tsx              # Program player (day-by-day)
  progress/page.tsx             # Progress dashboard
  cohort/page.tsx               # Cohort community feed
  account/page.tsx              # Signup/login + migration
  coach/page.tsx                # Coach portal (role-gated)
  admin/page.tsx                # Admin portal (role-gated)
  api/
    stripe/checkout/route.ts    # Create Stripe checkout session
    stripe/webhook/route.ts     # Handle Stripe webhooks
    supabase/migrate-local/route.ts  # Migrate localStorage to DB
    storage/sign-url/route.ts   # Generate signed URLs for videos

components/
  ui/                           # Reusable UI components
    Button.tsx
    Card.tsx
    Input.tsx
    Modal.tsx
    Progress.tsx
    Slider.tsx
  auth/                         # Authentication components
    AuthProvider.tsx
    AuthForm.tsx
    SoftPrompt.tsx
  triage/                       # Triage components
    TriageForm.tsx
    TriageResults.tsx
  program/                      # Program components
    DayRoutine.tsx
    DaySelector.tsx
    UpgradePrompt.tsx
  cohort/                       # Cohort components
    CohortFeed.tsx
  layout/
    Header.tsx

lib/
  supabase/
    client.ts                   # Browser Supabase client
    server.ts                   # Server Supabase client
    admin.ts                    # Service role client
  local/
    storage.ts                  # localStorage schema + helpers
    migrate.ts                  # Migration to Supabase
  program/
    seed.ts                     # Static program content
    types.ts                    # TypeScript types
  stripe.ts                     # Stripe client helpers
  env.ts                        # Environment variable helpers
  rls/
    roles.ts                    # Role-based access helpers

styles/
  globals.css                   # Global styles with Tailwind

supabase/
  migrations/
    0001_schema.sql             # Database schema
    0002_rls.sql                # Row-level security policies
```

## Database Schema

### Tables

- **profiles**: User profiles with role (user/coach/admin)
- **programs**: Program definitions (Desk Pain Reset)
- **program_days**: Day-by-day content
- **enrollments**: User program enrollments with tier
- **routine_completions**: Completed routines
- **triage_assessments**: Triage answers and recommendations
- **progress_checkins**: Weekly progress check-ins
- **video_submissions**: Video check-in submissions
- **video_assets**: Uploaded video file metadata
- **coach_feedback**: Coach feedback on submissions
- **cohorts**: Cohort groups by start date
- **cohort_members**: Cohort membership
- **cohort_posts**: Community posts
- **reports**: Content reports
- **subscriptions**: Stripe subscription/entitlement tracking
- **purchases**: One-time purchase records

## API Routes

| Route | Method | Auth | Description |
|-------|--------|------|-------------|
| `/api/stripe/checkout` | POST | Required | Create Stripe checkout session |
| `/api/stripe/webhook` | POST | - | Handle Stripe events |
| `/api/supabase/migrate-local` | POST | Required | Migrate localStorage data |
| `/api/storage/sign-url` | POST | Required | Generate signed URL for video |

## Environment Variables

### Required (from shared team)

| Variable | Type | Description |
|----------|------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Client | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server | Supabase service role key |
| `STRIPE_SECRET_KEY` | Server | Stripe secret key |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Client | Stripe publishable key |
| `STRIPE_WEBHOOK_SECRET` | Server | Stripe webhook signing secret |

### Project-Specific

| Variable | Type | Description | Feature |
|----------|------|-------------|---------|
| `NEXT_PUBLIC_APP_URL` | Client | App base URL | Redirect URLs |
| `NEXT_PUBLIC_STRIPE_CORE_PRICE_ID` | Client | Stripe Core tier price ID | Core upgrade button |
| `NEXT_PUBLIC_STRIPE_PLUS_PRICE_ID` | Client | Stripe Plus tier price ID | Plus upgrade button |

## Graceful Fallbacks

The app works without full configuration:

- **No Supabase**: Uses localStorage only (anonymous mode)
- **No Stripe keys**: Payment buttons hidden, free trial still works
- **No price IDs**: Upgrade prompts show "Payments not configured"
- **No webhook secret**: Webhooks process without signature verification

## Local Development

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Fill in your environment variables in .env.local

# Run development server
npm run dev
```

## Deployment

The app is configured for deployment on Vercel:

```bash
# Deploy to Vercel
npx vercel --yes

# Deploy to production
npx vercel --prod
```

## Database Migrations

Run migrations against your Supabase database:

1. Via Supabase Dashboard: Copy SQL from `supabase/migrations/` files
2. Via psql: `psql $DATABASE_URL -f supabase/migrations/0001_schema.sql`

## Supabase Storage

Create a private bucket named `user-videos` for video uploads:

1. Go to Supabase Dashboard > Storage
2. Create new bucket: `user-videos`
3. Set bucket to private (non-public)
4. Videos are accessed via signed URLs from the API

---

## Active Services

- Supabase (Database, Auth, Storage)
- Stripe (Payments)
- Vercel (Hosting)

## Inactive Services (needs setup)

| Service | Feature Dependency |
|---------|-------------------|
| `NEXT_PUBLIC_STRIPE_CORE_PRICE_ID` | Enables Core tier purchase button |
| `NEXT_PUBLIC_STRIPE_PLUS_PRICE_ID` | Enables Plus tier purchase button |

Without price IDs, the app still provides full free functionality (triage + 3-day program).
