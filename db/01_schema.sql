-- ClosetMatch database schema (Prototype 2)
-- Source of truth: Analyst's Specification 2, "Data Schema" and ERD.
-- Run in the Supabase SQL Editor on a clean project, BEFORE 02_seed.sql.
-- Table names match the Analyst's entity names exactly, so they are double-quoted
-- (Postgres folds unquoted names to lowercase, and "User" is a reserved word).

-- Re-runnable: drop existing ClosetMatch tables (children first).
drop table if exists "WardrobeUsage" cascade;
drop table if exists "OutfitPlan" cascade;
drop table if exists "OutfitItem" cascade;
drop table if exists "Outfit" cascade;
drop table if exists "ClothingItem" cascade;
drop table if exists "User" cascade;

-- Entity: User
-- Business rule: each User must have a unique email address.
create table "User" (
  user_id     uuid        primary key default gen_random_uuid(),
  name        text        not null check (length(trim(name)) > 0),
  email       text        not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at  timestamptz not null default now()
);

-- Entity: ClothingItem
-- Business rule: each ClothingItem belongs to one User; a User can have many ClothingItems.
create table "ClothingItem" (
  clothing_id uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references "User" (user_id) on delete cascade,
  name        text        not null check (length(trim(name)) > 0),
  image_url   text        not null check (length(trim(image_url)) > 0),
  color       text        not null check (length(trim(color)) > 0),
  category    text        not null check (category in ('Shirts', 'Pants', 'Shoes', 'Jackets', 'Accessories')),
  size        text        not null check (length(trim(size)) > 0),
  created_at  timestamptz not null default now()
);
create index clothingitem_user_category_idx on "ClothingItem" (user_id, category);

-- Entity: Outfit
-- Business rule: each Outfit belongs to one User; a User can create many Outfits.
create table "Outfit" (
  outfit_id   uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references "User" (user_id) on delete cascade,
  name        text        not null check (length(trim(name)) > 0),
  created_at  timestamptz not null default now()
);
create index outfit_user_idx on "Outfit" (user_id);

-- Entity: OutfitItem (many-to-many between Outfit and ClothingItem)
-- Business rules: a ClothingItem can be used in many Outfits; removing a ClothingItem
-- deletes only its OutfitItem links (on delete cascade), never the whole Outfit.
create table "OutfitItem" (
  outfit_item_id uuid        primary key default gen_random_uuid(),
  outfit_id      uuid        not null references "Outfit" (outfit_id) on delete cascade,
  clothing_id    uuid        not null references "ClothingItem" (clothing_id) on delete cascade,
  added_at       timestamptz not null default now(),
  unique (outfit_id, clothing_id)
);
create index outfititem_clothing_idx on "OutfitItem" (clothing_id);

-- Entity: OutfitPlan
-- Business rules: a User can plan an Outfit for a date or occasion; the same Outfit
-- can be planned more than once.
create table "OutfitPlan" (
  plan_id      uuid        primary key default gen_random_uuid(),
  user_id      uuid        not null references "User" (user_id) on delete cascade,
  outfit_id    uuid        not null references "Outfit" (outfit_id) on delete cascade,
  planned_date date,
  occasion     text,
  created_at   timestamptz not null default now(),
  check (planned_date is not null or (occasion is not null and length(trim(occasion)) > 0))
);
create index outfitplan_user_date_idx on "OutfitPlan" (user_id, planned_date);

-- Entity: WardrobeUsage
-- Business rules: WardrobeUsage records when a ClothingItem is worn; a ClothingItem
-- can have many WardrobeUsage records.
create table "WardrobeUsage" (
  usage_id    uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references "User" (user_id) on delete cascade,
  clothing_id uuid        not null references "ClothingItem" (clothing_id) on delete cascade,
  worn_date   date        not null default current_date,
  notes       text,
  created_at  timestamptz not null default now()
);
create index wardrobeusage_clothing_date_idx on "WardrobeUsage" (clothing_id, worn_date desc);

-- Privileges for the Express API.
-- The API connects with the service_role key. Newer Supabase projects do not always grant
-- table privileges to service_role automatically, so grant exactly what the API needs.
-- (anon and authenticated get nothing; see 03_policies.sql.)
grant usage on schema public to service_role;
grant select, insert, update, delete
  on "User", "ClothingItem", "Outfit", "OutfitItem", "OutfitPlan", "WardrobeUsage"
  to service_role;
grant usage, select on all sequences in schema public to service_role;
