# ClosetMatch

ClosetMatch is a mobile-first digital wardrobe application that helps users organize the
clothes they own, create and save outfits, plan what to wear, and track what they wear.
Built for MINS 350 - Business Systems Analysis.

> **Status:** Prototype 2. All 23 site-map pages work against a live Supabase database
> through the Express API. Requirements follow the Analyst's Specification 2.

## Tech stack

| Layer | Technology |
|-------|------------|
| Client | React 18 + Vite + React Router (mobile-first) |
| API | Node.js + Express, port 3000 |
| Database | Supabase (Postgres, Row Level Security) |

The browser talks only to the Express API. Only the API holds the Supabase service-role key.

## Project structure

```
closetmatch/
├── client/        React app: 23 pages matching the site map (src/siteMap.js)
├── api/           Express API, openapi.yaml, README.md (setup + endpoints)
├── db/            01_schema.sql, 02_seed.sql, 03_policies.sql
├── tests/         smoke.sh (cURL API smoke test)
└── docs/
    ├── PRD.md, TASKS.md, WORKSPACE_RULES.md, CONFLICTS.md, SITE_MAP.md
    ├── prototype-2/           ClosetMatch_Prototype_2.pdf + one screenshot per page
    └── source-documents/      Baseline Plan, specifications, user stories
```

## Getting started

Requirements: Node.js 20+ and npm, and a Supabase project with `db/01`-`03` applied.

```bash
npm install
cp api/.env.example api/.env         # add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
cp client/.env.example client/.env   # API address only, no Supabase keys

npm run dev:api      # http://localhost:3000/api/health
npm run dev:client   # http://localhost:5173
BASE_URL=http://localhost:3000 ./tests/smoke.sh
```

Details: [`api/README.md`](api/README.md). API contract: [`api/openapi.yaml`](api/openapi.yaml).

## User stories (Specification 2)

1 Add Clothing, 2 Organize Clothing, 3 Edit Clothing, 4 View Clothing Details, 5 Find Matches,
6 Create Outfit, 7 Save Outfit, 8 Swap Clothing, 9 Reuse Clothing, 10 Plan Outfit,
11 Track Clothing Usage, 12 View Rarely Worn Clothing.

Out of scope: shopping, sharing outfits, AI recommendations, weather suggestions (future).
