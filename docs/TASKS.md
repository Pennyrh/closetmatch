# ClosetMatch - Development Task List

Stories follow Specification 2. Status reflects Prototype 2 (mock-data screens, then the live
Express + Supabase API). "Done" means the acceptance criteria were checked by the automated
browser test or the cURL smoke test.

## Phase 0 - Foundation

| Task | Acceptance criteria | Status |
|------|---------------------|--------|
| T-00a Repo scaffold | React client, Express API, docs, `.gitignore` excludes `.env` and `node_modules` | Done |
| T-00b Database | `db/01_schema.sql` creates the 6 approved tables; `02_seed.sql` inserts 3-5 rows per table; both rerun without edits; `03_policies.sql` blocks the anon key | Done (local and hosted Supabase) |
| T-00c Site map | 23 pages, titles match the site map, bottom nav + breadcrumbs reach every page | Done |

## Phase 1 - Manage Clothing

| Task | Acceptance criteria | Status |
|------|---------------------|--------|
| T-01 Story 1 Add Clothing | Picture (camera/gallery or URL), name, color, category, size all required; errors shown per field; saved item opens Clothing Details | Done |
| T-02 Story 2 Organize Clothing | Filter chips for each category and All; empty category shows a message | Done |
| T-03 Story 3 Edit Clothing | Form prefilled; same validation as Add; changes visible on details page | Done |
| T-04 Story 4 View Clothing Details | Shows picture, color, category, size, times worn, last worn, outfits using it | Done |
| T-04b Delete clothing (Spec 2 rule) | Warning lists affected outfits; optional replacement; outfits are never deleted | Done |

## Phase 2 - Outfits

| Task | Acceptance criteria | Status |
|------|---------------------|--------|
| T-05 Story 6 Create Outfit | Select 2+ items grouped by category; preview shows the outfit; fewer than 2 shows an error | Done |
| T-06 Story 7 Save Outfit | Name required (max 60); saved outfit appears in View Saved Outfits | Done |
| T-07 Story 8 Swap Clothing | Pick outfit, item to replace, replacement; item already in outfit is rejected (409) | Done |
| T-08 Remove Clothing from Outfit | Removes one item; the outfit is kept | Done |
| T-09 Story 9 Reuse Clothing | Same item can be in several outfits (seed: White Oxford Shirt in 2 outfits) | Done |

## Phase 3 - Matching and Planning

| Task | Acceptance criteria | Status |
|------|---------------------|--------|
| T-10 Story 5 Find Matches | Pick an item; list matching items with a reason; link to Create Outfit | Done (prototype rule, CONFLICTS Q1) |
| T-11 Story 10 Plan Outfit | Choose saved outfit, then date and/or occasion; past dates rejected; plans sorted by date | Done |

## Phase 4 - Usage Tracking

| Task | Acceptance criteria | Status |
|------|---------------------|--------|
| T-12 Story 11 Track Clothing Usage | Record item + date (not in future) + notes; history newest first; times worn / last worn table with "Worn today" | Done |
| T-13 Story 12 View Rarely Worn | Never worn or not worn in 30+ days, never-worn first | Done |

## Phase 5 - API, Documentation, Delivery

| Task | Acceptance criteria | Status |
|------|---------------------|--------|
| T-14 Express API | Port 3000; 11 GET + 8 write routes; validation, 400/404/409/413/502/503 errors; service-role key server-side only | Done |
| T-15 Frontend uses API | All screens call `/api/*`; no browser requests to Supabase | Done |
| T-16 OpenAPI | `api/openapi.yaml` documents every route; validates as OpenAPI 3.0 | Done |
| T-17 API README + smoke test | `api/README.md`; `tests/smoke.sh` runs 5 GET + 1 POST + 3 error checks, exits non-zero on failure | Done |
| T-18 Screenshots | `docs/prototype-2/ClosetMatch_Prototype_2.pdf`, one page per site-map page | Done |
| T-19 Remote Supabase | Project created, instructor invited as Administrator, scripts run, counts 3/5/3/5/3/5 | Done (counts verified; instructor invite pending acceptance) |
