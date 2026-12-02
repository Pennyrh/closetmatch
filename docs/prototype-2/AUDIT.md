# ClosetMatch Prototype 2 - Assignment Audit

PASS = verified by a test or by evidence in this repo. USER-REPORTED = the project owner
confirmed it, but no test output is in the repo. Local tests ran against a local Supabase
stack using the same `db/` scripts.

| # | Requirement | Status | Evidence |
|---|-------------|--------|----------|
| 1 | Existing repo used, no new scaffolding | PASS | Git history continues from the scaffold commit |
| 2 | Specification 2 is the source of truth | PASS | `docs/source-documents/Specification 2.pdf`, `docs/PRD.md`, `docs/CONFLICTS.md` |
| 3 | Supabase project created | PASS | `supabase-row-counts.png` (hosted SQL Editor) |
| 4 | Instructor added as Administrator | USER-REPORTED | Invitation sent; pending the instructor's acceptance |
| 5 | Secrets in local `.env` only, service-role key server-side | PASS | `.gitignore`; `client/.env.example` has no Supabase keys; no Supabase import in `client/src` |
| 6 | `db/01_schema.sql` matches approved entities, keys, relationships, constraints | PASS | 6 tables: User, ClothingItem, Outfit, OutfitItem, OutfitPlan, WardrobeUsage |
| 7 | `db/02_seed.sql`, 3-5 rows per table | PASS | Hosted counts 3, 5, 3, 5, 3, 5 (`supabase-row-counts.png`) |
| 8 | Schema then seed run without manual edits | PASS | `01_schema.sql` now grants `service_role` table, schema, and sequence access; tested on a database with no default grants (simulating a new hosted project) |
| 9 | `db/03_policies.sql` (optional) | PASS | RLS on all tables; anon/authenticated have no access |
| 10 | 23 pages match the final site map 1:1, titles match | PASS | `client/src/siteMap.js`; `SITE_MAP.md` |
| 11 | Working navigation | PASS | Automated browser test: bottom nav, breadcrumbs, links |
| 12 | Forms with client-side validation | PASS | Browser test: add/edit clothing, outfit, swap, plan, usage errors |
| 13 | List and detail views | PASS | View Clothing, Clothing Details, Saved Outfits, Planned Outfits, Usage History |
| 14 | Mock-data stage with no live API calls | PASS | Browser test with `VITE_USE_MOCK=true`: 0 external requests |
| 15 | One screenshot per page + combined PDF | PASS | `screenshots/` (23 PNG), `ClosetMatch_Prototype_2.pdf` (cover + 23 pages) |
| 16 | Express on port 3000 using service-role key from env | PASS | `api/src/index.js`, `api/src/lib/supabase.js` |
| 17 | 3+ GET endpoints, 1+ write endpoint | PASS | 11 GET, 8 write (POST/PUT/PATCH/DELETE) |
| 18 | Validation, status codes, error handling, authorization | PASS | cURL tests: 400, 404, 409, 413, 502/503; all queries scoped to the configured owner |
| 19 | Frontend calls only Express | PASS | Browser test: 98 `/api` requests, 0 Supabase requests, 28/28 checks |
| 20 | Live Supabase data through the API | PASS | Hosted smoke test reads seed data and writes a usage record (`smoke-test-hosted.png`); browser test confirmed the frontend loads data only via `/api` |
| 21 | `api/openapi.yaml` (OpenAPI 3.0), every route documented | PASS | Validated with `openapi-spec-validator`; 12 paths, 19 operations |
| 22 | `api/README.md` | PASS | Setup, env vars, endpoints, authorization, troubleshooting, smoke test |
| 23 | `tests/smoke.sh` (cURL, `BASE_URL` from env, non-zero exit, no secrets) | PASS | 10/10 on the owner's Mac against hosted Supabase (`smoke-test-hosted.png`); exit 1 when the API is unreachable |
| 24 | Committed and pushed without secrets, no force-push | PASS | `.env` files ignored; normal pushes to `main` |

## Limits

- Specification 2 has no login or roles, so the API acts for one configured owner (`CLOSETMATCH_USER_ID`).
- The Find Matches rule and the 30-day "rarely worn" threshold are prototype assumptions (see `docs/CONFLICTS.md`).
