#!/usr/bin/env bash
# ClosetMatch API smoke test (macOS / Linux, needs bash + curl).
#
#   BASE_URL=http://localhost:3000 ./tests/smoke.sh
#
# Environment:
#   BASE_URL   API root without /api (default http://localhost:3000)
#   API_TOKEN  optional bearer token, sent only if set (the Prototype 2 API needs none;
#              Supabase keys stay inside api/.env and are never used here)
#
# Exercises 5 GET endpoints and 1 write endpoint (POST /api/usage), checks status codes
# and response shape, and exits non-zero on the first failure. It writes one usage record.
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:3000}"
BASE_URL="${BASE_URL%/}"
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT

AUTH=()
if [[ -n "${API_TOKEN:-}" ]]; then AUTH=(-H "Authorization: Bearer ${API_TOKEN}"); fi

pass=0
fail() { echo "FAIL  $1"; echo "      response: $(head -c 300 "$TMP")"; echo "$pass check(s) passed before failure."; exit 1; }

# check <label> <expected status> <grep pattern or ""> <curl args...>
check() {
  local label="$1" expected="$2" pattern="$3"; shift 3
  local status
  status="$(curl -sS -o "$TMP" -w '%{http_code}' --max-time 15 ${AUTH[@]+"${AUTH[@]}"} "$@")" || fail "$label (could not connect to $BASE_URL)"
  [[ "$status" == "$expected" ]] || fail "$label: expected HTTP $expected, got $status"
  if [[ -n "$pattern" ]] && ! grep -q "$pattern" "$TMP"; then fail "$label: response missing $pattern"; fi
  echo "PASS  $label -> $status"
  pass=$((pass + 1))
}

json_field() { sed -n "s/.*\"$1\":\"\([^\"]*\)\".*/\1/p" "$TMP" | head -n 1; }

echo "ClosetMatch smoke test against $BASE_URL"

check "GET /api/health"                      200 '"status":"ok"'   "$BASE_URL/api/health"
check "GET /api/clothing"                    200 '"clothing_id"'   "$BASE_URL/api/clothing"
CLOTHING_ID="$(json_field clothing_id)"
[[ -n "$CLOTHING_ID" ]] || fail "GET /api/clothing returned no clothing items (run db/02_seed.sql)"
check "GET /api/clothing?category=Shirts"    200 '"category":"Shirts"' "$BASE_URL/api/clothing?category=Shirts"
check "GET /api/clothing/:id"                200 '"times_worn"'    "$BASE_URL/api/clothing/$CLOTHING_ID"
check "GET /api/outfits"                     200 '"items"'         "$BASE_URL/api/outfits"
check "GET /api/usage/rarely-worn"           200 ''                "$BASE_URL/api/usage/rarely-worn"

TODAY="$(date +%F)"
check "POST /api/usage (valid)"              201 '"usage_id"' -X POST -H 'Content-Type: application/json' \
  -d "{\"clothing_id\":\"$CLOTHING_ID\",\"worn_date\":\"$TODAY\",\"notes\":\"smoke test\"}" "$BASE_URL/api/usage"

check "POST /api/usage (invalid -> 400)"     400 '"details"' -X POST -H 'Content-Type: application/json' \
  -d '{"clothing_id":"not-a-uuid","worn_date":"tomorrow"}' "$BASE_URL/api/usage"
check "GET /api/clothing/:id (unknown -> 404)" 404 '"error"' "$BASE_URL/api/clothing/00000000-0000-4000-8000-000000000000"
check "GET /api/clothing?category=Hats (-> 400)" 400 '"error"' "$BASE_URL/api/clothing?category=Hats"

echo "All $pass checks passed."
