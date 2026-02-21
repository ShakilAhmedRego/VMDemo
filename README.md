# VerifiedMeasure — Intelligence Platform

Production-ready Next.js 14 App Router + Supabase DaaS dashboard.
One unified shell, 16 distinct vertical intelligence dashboards, credit-based unlock system.

## Architecture

```
BROWSER (Next.js on Vercel)
├── Unified Shell: TopNav | MegaMenu switcher | CreditChip | DarkMode | AdminLink
└── /dashboard/[verticalKey]
    └── VerticalRenderer → dynamic import → components/verticals/{key}/Dashboard.tsx
          ├── KPIs (unique per vertical)
          ├── Chart (unique type per vertical)
          ├── Table (unique columns, locked/unlocked rows)
          └── Drawer (unique tabs per vertical)

SUPABASE (anon key only — RLS enforced)
├── auth.users + user_profiles (role: user | admin)
├── credit_ledger (append-only, balance = SUM(delta))
├── 16x data tables   — authenticated users SELECT all (preview)
├── 16x access tables — own unlocked rows only (RLS)
└── 16x unlock_*_secure() RPCs (SECURITY DEFINER)
      → find new ids, check balance, insert access rows, deduct credits atomically
```

## Project Structure

```
verifiedmeasure/
├── supabase/
│   ├── schema.sql         ← RUN FIRST: tables, RLS policies, RPCs, trigger
│   └── seed.sql           ← RUN SECOND: ~15 realistic rows per vertical
├── app/
│   ├── layout.tsx
│   ├── page.tsx           → redirect /dashboard
│   ├── globals.css
│   └── dashboard/
│       ├── layout.tsx
│       ├── page.tsx       → redirect /dashboard/dealflow
│       └── [verticalKey]/page.tsx   ← 16 vertical routes
├── components/
│   ├── ui/index.tsx       ← KPICard, Badge, Card, Spinner, Empty
│   ├── shell/
│   │   ├── TopNav.tsx
│   │   ├── VerticalSwitcher.tsx   ← mega-menu, 4-col grid, searchable
│   │   ├── Drawer.tsx
│   │   └── UnlockBar.tsx
│   └── verticals/
│       ├── useVerticalData.ts     ← shared hook: rows, access, credits, unlock
│       ├── VerticalRenderer.tsx   ← dynamic importer for all 16
│       ├── dealflow/Dashboard.tsx
│       ├── salesintel/Dashboard.tsx
│       ├── supplyintel/Dashboard.tsx
│       ├── clinicalintel/Dashboard.tsx
│       ├── legalintel/Dashboard.tsx
│       ├── marketresearch/Dashboard.tsx
│       ├── academicintel/Dashboard.tsx
│       ├── creatorintel/Dashboard.tsx
│       ├── gamingintel/Dashboard.tsx
│       ├── realestateintel/Dashboard.tsx
│       ├── privatecreditintel/Dashboard.tsx
│       ├── cyberintel/Dashboard.tsx
│       ├── biopharmintel/Dashboard.tsx
│       ├── industrialintel/Dashboard.tsx
│       ├── govintel/Dashboard.tsx
│       └── insuranceintel/Dashboard.tsx
├── lib/
│   ├── supabase.ts        ← @supabase/ssr browser client
│   ├── verticals.ts       ← VERTICALS config registry (16 entries)
│   ├── credits.ts         ← getCreditBalance()
│   ├── access.ts          ← getUnlockedIds() / unlockIds()
│   └── auth.ts            ← getSession() / getUserRole()
├── public/verticals/{key}/  ← place hero.png, icon.png, banner.png here
├── .env.example
├── next.config.js
└── package.json
```

## Supabase Setup

### Step 1 — Run schema.sql

SQL Editor → paste `supabase/schema.sql` → Run.

Creates: 16 data tables + 16 access tables + user_profiles + credit_ledger + RLS policies + 16 unlock RPCs + signup trigger.

### Step 2 — Run seed.sql

Paste `supabase/seed.sql` → Run. Inserts ~15 realistic rows per vertical for dev/testing.

### Step 3 — Add test credits

```sql
-- Find your user UUID after signing up in the app
SELECT id, email FROM auth.users;

-- Grant 1000 credits
INSERT INTO credit_ledger (user_id, delta, reason)
VALUES ('YOUR_USER_UUID', 1000, 'initial_test_credits');

-- Optional: make yourself admin
UPDATE user_profiles SET role = 'admin' WHERE id = 'YOUR_USER_UUID';
```

## Local Development

```bash
npm install
cp .env.example .env.local
# Edit .env.local with your Supabase URL and anon key
npm run dev
# → http://localhost:3000 → /dashboard/dealflow
```

## Vercel Deployment

1. Push to GitHub
2. Import in Vercel
3. Add env vars: NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY
4. Deploy

No service role key. No secrets in browser. All unlock logic is in SECURITY DEFINER RPCs.

## The 16 Verticals

| Key | Table | Unique UI Element |
|-----|-------|-------------------|
| dealflow | companies | Bar: funding stage distribution |
| salesintel | b2b_leads | Horizontal funnel bar chart |
| supplyintel | suppliers | Scatter: risk vs lead time |
| clinicalintel | clinical_trials | Pie: phase distribution |
| legalintel | legal_cases | Recent filings timeline panel |
| marketresearch | market_entities | Scatter: trend vs sentiment |
| academicintel | papers | Citation count histogram |
| creatorintel | creators | Platform breakdown bar chart |
| gamingintel | game_studios | Engine usage progress bars |
| realestateintel | properties | Valuation band bar chart |
| privatecreditintel | private_companies | Credit risk distribution bars |
| cyberintel | organizations | Dark inner UI + threat alert panel |
| biopharmintel | drug_programs | Pie: phase distribution |
| industrialintel | industrial_facilities | Horizontal bar: facility types |
| govintel | gov_opportunities | Deadline urgency countdown list |
| insuranceintel | insurance_accounts | Pie: account types + compliance bars |

## Credit + Unlock Flow

```
User selects rows → UnlockBar appears (new count + credit cost preview)
→ "Unlock Selected" → supabase.rpc('unlock_{thing}_secure', { p_{thing}_ids: ids })
→ RPC (SECURITY DEFINER):
    1. Compute new_ids = requested EXCEPT already unlocked
    2. IF balance < cost → RAISE EXCEPTION 'Insufficient credits'
    3. INSERT {thing}_access rows (user_id + item_id)
    4. INSERT credit_ledger row (negative delta)
→ UI refresh: locked blur removed, Unlocked badge shown, credit balance updated
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| NEXT_PUBLIC_SUPABASE_URL | yes | Supabase project URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | yes | Supabase anon (public) key |

No service role key needed. No .env committed (in .gitignore).
