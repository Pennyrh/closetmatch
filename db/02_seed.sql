-- ClosetMatch seed data (Prototype 2)
-- Run AFTER 01_schema.sql on a clean database (01_schema.sql recreates the tables).
-- Fixed UUIDs keep relationships valid and let the client, API, and smoke test refer
-- to the demo user (Maya Johnson). Dates are relative to the day the script runs so
-- planned outfits stay upcoming and usage history stays realistic.
-- Every table gets 3-5 rows.

-- User (3 rows)
insert into "User" (user_id, name, email) values
  ('11111111-1111-4111-8111-111111111111', 'Maya Johnson', 'maya.johnson@example.com'),
  ('22222222-2222-4222-8222-222222222222', 'Daniel Ruiz',  'daniel.ruiz@example.com'),
  ('33333333-3333-4333-8333-333333333333', 'Priya Patel',  'priya.patel@example.com');

-- ClothingItem (5 rows, one per category, all in Maya's closet)
insert into "ClothingItem" (clothing_id, user_id, name, image_url, color, category, size) values
  ('c0000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'White Oxford Shirt',  '/images/white-oxford-shirt.svg',  'White', 'Shirts',      'M'),
  ('c0000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', 'Dark Wash Jeans',     '/images/dark-wash-jeans.svg',     'Blue',  'Pants',       '30'),
  ('c0000000-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111', 'Black Chelsea Boots', '/images/black-chelsea-boots.svg', 'Black', 'Shoes',       '8'),
  ('c0000000-0000-4000-8000-000000000004', '11111111-1111-4111-8111-111111111111', 'Camel Wool Coat',     '/images/camel-wool-coat.svg',     'Camel', 'Jackets',     'M'),
  ('c0000000-0000-4000-8000-000000000005', '11111111-1111-4111-8111-111111111111', 'Red Silk Scarf',      '/images/red-silk-scarf.svg',      'Red',   'Accessories', 'One Size');

-- Outfit (3 rows)
insert into "Outfit" (outfit_id, user_id, name) values
  ('a0000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'Casual Friday'),
  ('a0000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', 'Weekend Brunch'),
  ('a0000000-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111', 'Winter Walk');

-- OutfitItem (5 rows). The White Oxford Shirt is reused in two outfits.
insert into "OutfitItem" (outfit_item_id, outfit_id, clothing_id) values
  ('b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000001'),
  ('b0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000002'),
  ('b0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000001'),
  ('b0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000005'),
  ('b0000000-0000-4000-8000-000000000005', 'a0000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000004');

-- OutfitPlan (3 rows). Casual Friday is planned twice.
insert into "OutfitPlan" (plan_id, user_id, outfit_id, planned_date, occasion) values
  ('d0000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'a0000000-0000-4000-8000-000000000001', current_date + 3,  'Work'),
  ('d0000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', 'a0000000-0000-4000-8000-000000000002', current_date + 5,  'Brunch with friends'),
  ('d0000000-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111', 'a0000000-0000-4000-8000-000000000001', current_date + 10, 'Work');

-- WardrobeUsage (5 rows). Coat and scarf have never been worn; jeans last worn 45 days ago.
insert into "WardrobeUsage" (usage_id, user_id, clothing_id, worn_date, notes) values
  ('e0000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'c0000000-0000-4000-8000-000000000001', current_date - 2,  'Team meeting'),
  ('e0000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', 'c0000000-0000-4000-8000-000000000001', current_date - 9,  'Class presentation'),
  ('e0000000-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111', 'c0000000-0000-4000-8000-000000000001', current_date - 16, null),
  ('e0000000-0000-4000-8000-000000000004', '11111111-1111-4111-8111-111111111111', 'c0000000-0000-4000-8000-000000000003', current_date - 5,  'Dinner downtown'),
  ('e0000000-0000-4000-8000-000000000005', '11111111-1111-4111-8111-111111111111', 'c0000000-0000-4000-8000-000000000002', current_date - 45, 'Road trip');
