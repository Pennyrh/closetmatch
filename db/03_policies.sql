-- ClosetMatch security policies (Prototype 2) - optional but recommended.
-- Run AFTER 01_schema.sql (before or after 02_seed.sql).
--
-- The React client never talks to Supabase; it only calls the Express API.
-- The API uses the service_role key, which bypasses Row Level Security.
-- Enabling RLS with NO policies therefore blocks the public anon key (and any
-- logged-in Supabase user) from reading or writing ClosetMatch data directly,
-- while the API keeps full access and enforces per-user ownership itself.

alter table "User"          enable row level security;
alter table "ClothingItem"  enable row level security;
alter table "Outfit"        enable row level security;
alter table "OutfitItem"    enable row level security;
alter table "OutfitPlan"    enable row level security;
alter table "WardrobeUsage" enable row level security;

revoke all on "User", "ClothingItem", "Outfit", "OutfitItem", "OutfitPlan", "WardrobeUsage"
  from anon, authenticated;

-- Re-assert the API's access (also granted in 01_schema.sql) so this script can be run on its own.
grant usage on schema public to service_role;
grant select, insert, update, delete
  on "User", "ClothingItem", "Outfit", "OutfitItem", "OutfitPlan", "WardrobeUsage"
  to service_role;
grant usage, select on all sequences in schema public to service_role;
