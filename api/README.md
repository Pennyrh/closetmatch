# ClosetMatch API

Express REST API for ClosetMatch Prototype 2. It is the only part of the system that talks to
Supabase. The React client calls this API (never Supabase directly), and the Supabase
service-role key stays in `api/.env` on the server.

- Base URL: `http://localhost:3000`
- Contract: [`openapi.yaml`](./openapi.yaml) (OpenAPI 3.0). Paste it into https://editor.swagger.io to browse it.
- Smoke test: [`../tests/smoke.sh`](../tests/smoke.sh)

## 1. Install

Requires Node.js 20+ and npm. From the project root:

```bash
npm install
```

## 2. Database (Supabase)

In your Supabase project, open **SQL Editor → New query** and run these files in order:

1. `db/01_schema.sql` (tables, keys, constraints, and the `service_role` grants the API needs; safe to rerun, it drops and recreates the tables)
2. `db/02_seed.sql` (sample data: 3 users, 5 clothing items, 3 outfits, 5 outfit items, 3 plans, 5 usage records)
3. `db/03_policies.sql` (turns on Row Level Security and blocks the public anon key; only the API's service-role key can read or write)

Newer Supabase projects do not automatically give `service_role` access to tables created in the SQL Editor, which causes `permission denied` errors in the API. `01_schema.sql` grants `SELECT, INSERT, UPDATE, DELETE` on the six tables plus schema and sequence usage, so no manual fix is needed.

Check the counts:

```sql
select (select count(*) from "User") users, (select count(*) from "ClothingItem") clothing,
       (select count(*) from "Outfit") outfits, (select count(*) from "OutfitItem") outfit_items,
       (select count(*) from "OutfitPlan") plans, (select count(*) from "WardrobeUsage") usage;
-- expected: 3 | 5 | 3 | 5 | 3 | 5
```

## 3. Environment

```bash
cp api/.env.example api/.env
cp client/.env.example client/.env
```

Edit `api/.env`. The values are under **Project Settings → Data API** (URL) and **Project Settings → API Keys** (keys):

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | no | API port, default `3000` |
| `CLIENT_ORIGIN` | no | Browser origin allowed by CORS, default `http://localhost:5173` |
| `SUPABASE_URL` | yes | `https://<project-ref>.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | yes | Service-role key. **Server only: never put it in `client/.env` or commit it** |
| `SUPABASE_ANON_KEY` | no | Not used by the API; kept for reference |
| `CLOSETMATCH_USER_ID` | no | Wardrobe owner the API acts for, default seed user Maya Johnson (`11111111-1111-4111-8111-111111111111`) |

`api/.env` and `client/.env` are listed in `.gitignore`. Check with `git check-ignore api/.env client/.env`; it should print both paths.

### Troubleshooting

| Symptom | Fix |
| --- | --- |
| `EADDRINUSE: port 3000` | Another process uses port 3000: `lsof -i :3000`, stop it, or set `PORT` in `api/.env` and use the same port in `BASE_URL` |
| `Database is not configured` (503) | `SUPABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` missing in `api/.env` |
| `Database request failed` (502) | Wrong URL or key (use the service_role key, not anon), or scripts not run; the API terminal shows the Supabase error |
| Errors right after rerunning `01_schema.sql` | Wait a few seconds for Supabase to reload its schema cache, then retry |

## 4. Start

```bash
npm run dev:api      # API on http://localhost:3000 (restarts on file changes)
npm run dev:client   # React app on http://localhost:5173
```

Quick check: `curl http://localhost:3000/api/health` returns `{"status":"ok",...}`.

The client reads `VITE_API_URL` (default `/api`; the Vite dev server forwards `/api` to port 3000).
To run the earlier mock-data version of the screens, start the client with `VITE_USE_MOCK=true`.

## 5. Endpoints

| Method | Path | Screen / story |
| --- | --- | --- |
| GET | `/api/health` | Health check (no database) |
| GET | `/api/me` | Current wardrobe owner |
| GET | `/api/clothing?category=` | View Clothing, Organize/Filter by Category |
| GET | `/api/clothing/:id` | Clothing Details (times worn, last worn, outfits) |
| GET | `/api/clothing/:id/matches` | Find Matches |
| POST | `/api/clothing` | Add Clothing |
| PATCH | `/api/clothing/:id` | Edit Clothing |
| DELETE | `/api/clothing/:id?replacement_id=` | Delete clothing; saved outfits are kept |
| GET | `/api/outfits` | View Saved Outfits |
| GET | `/api/outfits/:id` | Outfit |
| POST | `/api/outfits` | Create Outfit + Save Outfit |
| PUT | `/api/outfits/:id/items/:clothingId` | Swap/Replace Clothing |
| DELETE | `/api/outfits/:id/items/:clothingId` | Remove Clothing from Outfit |
| GET | `/api/plans` | View Planned Outfits |
| POST | `/api/plans` | Plan an Outfit + Choose Date/Occasion |
| GET | `/api/usage` | View Usage History |
| POST | `/api/usage` | Record Clothing Usage |
| GET | `/api/usage/summary` | Track When Clothing Is Worn |
| GET | `/api/usage/rarely-worn?days=30` | View Rarely Worn Items |

Status codes: `200` OK, `201` created, `400` validation error (with `details` per field),
`404` not found or not yours, `409` conflict (item already in outfit), `413` body over 2 MB,
`502` Supabase error (details logged on the server only), `503` Supabase not configured.

### Authorization

Specification 2 has no login and no user roles for this version. The API therefore acts for
one configured wardrobe owner (`CLOSETMATCH_USER_ID`). The browser cannot pick the user;
every query is filtered by that owner, and ids that belong to another user return `404`.
Supabase access uses the service-role key only on the server, and `db/03_policies.sql`
blocks the public anon key, so the data cannot be read with keys found in the browser.

## 6. Smoke test (macOS / Linux)

With the API running and the seed data loaded:

```bash
BASE_URL=http://localhost:3000 ./tests/smoke.sh
```

It calls 5 GET endpoints and 1 write endpoint (`POST /api/usage`), plus 3 error cases,
checks every status code, prints PASS/FAIL per check, and exits with a non-zero code on the
first failure. It reads `BASE_URL` (and an optional `API_TOKEN`) from the environment and
never prints secrets. Each run adds one usage record dated today.

Example output:

```
ClosetMatch smoke test against http://localhost:3000
PASS  GET /api/health -> 200
...
All 10 checks passed.
```
