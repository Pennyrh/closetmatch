// Local mock data for the Prototype 2 frontend stage. Mirrors db/02_seed.sql.
function offsetDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const local = new Date(d - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export const DEMO_USER_ID = '11111111-1111-4111-8111-111111111111';

export const users = [
  { user_id: DEMO_USER_ID, name: 'Maya Johnson', email: 'maya.johnson@example.com' },
  { user_id: '22222222-2222-4222-8222-222222222222', name: 'Daniel Ruiz', email: 'daniel.ruiz@example.com' },
  { user_id: '33333333-3333-4333-8333-333333333333', name: 'Priya Patel', email: 'priya.patel@example.com' },
];

export const clothingItems = [
  { clothing_id: 'c0000000-0000-4000-8000-000000000001', user_id: DEMO_USER_ID, name: 'White Oxford Shirt', image_url: '/images/white-oxford-shirt.svg', color: 'White', category: 'Shirts', size: 'M' },
  { clothing_id: 'c0000000-0000-4000-8000-000000000002', user_id: DEMO_USER_ID, name: 'Dark Wash Jeans', image_url: '/images/dark-wash-jeans.svg', color: 'Blue', category: 'Pants', size: '30' },
  { clothing_id: 'c0000000-0000-4000-8000-000000000003', user_id: DEMO_USER_ID, name: 'Black Chelsea Boots', image_url: '/images/black-chelsea-boots.svg', color: 'Black', category: 'Shoes', size: '8' },
  { clothing_id: 'c0000000-0000-4000-8000-000000000004', user_id: DEMO_USER_ID, name: 'Camel Wool Coat', image_url: '/images/camel-wool-coat.svg', color: 'Camel', category: 'Jackets', size: 'M' },
  { clothing_id: 'c0000000-0000-4000-8000-000000000005', user_id: DEMO_USER_ID, name: 'Red Silk Scarf', image_url: '/images/red-silk-scarf.svg', color: 'Red', category: 'Accessories', size: 'One Size' },
];

export const outfits = [
  { outfit_id: 'a0000000-0000-4000-8000-000000000001', user_id: DEMO_USER_ID, name: 'Casual Friday' },
  { outfit_id: 'a0000000-0000-4000-8000-000000000002', user_id: DEMO_USER_ID, name: 'Weekend Brunch' },
  { outfit_id: 'a0000000-0000-4000-8000-000000000003', user_id: DEMO_USER_ID, name: 'Winter Walk' },
];

export const outfitItems = [
  { outfit_item_id: 'b0000000-0000-4000-8000-000000000001', outfit_id: 'a0000000-0000-4000-8000-000000000001', clothing_id: 'c0000000-0000-4000-8000-000000000001' },
  { outfit_item_id: 'b0000000-0000-4000-8000-000000000002', outfit_id: 'a0000000-0000-4000-8000-000000000001', clothing_id: 'c0000000-0000-4000-8000-000000000002' },
  { outfit_item_id: 'b0000000-0000-4000-8000-000000000003', outfit_id: 'a0000000-0000-4000-8000-000000000002', clothing_id: 'c0000000-0000-4000-8000-000000000001' },
  { outfit_item_id: 'b0000000-0000-4000-8000-000000000004', outfit_id: 'a0000000-0000-4000-8000-000000000002', clothing_id: 'c0000000-0000-4000-8000-000000000005' },
  { outfit_item_id: 'b0000000-0000-4000-8000-000000000005', outfit_id: 'a0000000-0000-4000-8000-000000000003', clothing_id: 'c0000000-0000-4000-8000-000000000004' },
];

export const outfitPlans = [
  { plan_id: 'd0000000-0000-4000-8000-000000000001', user_id: DEMO_USER_ID, outfit_id: 'a0000000-0000-4000-8000-000000000001', planned_date: offsetDate(3), occasion: 'Work' },
  { plan_id: 'd0000000-0000-4000-8000-000000000002', user_id: DEMO_USER_ID, outfit_id: 'a0000000-0000-4000-8000-000000000002', planned_date: offsetDate(5), occasion: 'Brunch with friends' },
  { plan_id: 'd0000000-0000-4000-8000-000000000003', user_id: DEMO_USER_ID, outfit_id: 'a0000000-0000-4000-8000-000000000001', planned_date: offsetDate(10), occasion: 'Work' },
];

export const wardrobeUsage = [
  { usage_id: 'e0000000-0000-4000-8000-000000000001', user_id: DEMO_USER_ID, clothing_id: 'c0000000-0000-4000-8000-000000000001', worn_date: offsetDate(-2), notes: 'Team meeting' },
  { usage_id: 'e0000000-0000-4000-8000-000000000002', user_id: DEMO_USER_ID, clothing_id: 'c0000000-0000-4000-8000-000000000001', worn_date: offsetDate(-9), notes: 'Class presentation' },
  { usage_id: 'e0000000-0000-4000-8000-000000000003', user_id: DEMO_USER_ID, clothing_id: 'c0000000-0000-4000-8000-000000000001', worn_date: offsetDate(-16), notes: null },
  { usage_id: 'e0000000-0000-4000-8000-000000000004', user_id: DEMO_USER_ID, clothing_id: 'c0000000-0000-4000-8000-000000000003', worn_date: offsetDate(-5), notes: 'Dinner downtown' },
  { usage_id: 'e0000000-0000-4000-8000-000000000005', user_id: DEMO_USER_ID, clothing_id: 'c0000000-0000-4000-8000-000000000002', worn_date: offsetDate(-45), notes: 'Road trip' },
];
