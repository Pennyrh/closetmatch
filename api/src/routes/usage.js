import { Router } from 'express';
import { supabase } from '../lib/supabase.js';
import { asyncHandler, badRequest, unwrap } from '../lib/http.js';
import { hasErrors, validateUsage } from '../lib/validate.js';
import { RARELY_WORN_DAYS, rarelyWorn, summarizeUsage } from '../lib/wardrobe.js';
import { getOwnedClothing } from './clothing.js';

const router = Router();
const CLOTHING = 'clothing_id, user_id, name, image_url, color, category, size, created_at';
const COLUMNS = 'usage_id, user_id, clothing_id, worn_date, notes, created_at';

async function usageSummary(userId) {
  const [items, usage] = await Promise.all([
    supabase.from('ClothingItem').select(CLOTHING).eq('user_id', userId).order('created_at'),
    supabase.from('WardrobeUsage').select('clothing_id, worn_date').eq('user_id', userId),
  ]);
  return summarizeUsage(unwrap(items), unwrap(usage));
}

// GET /api/usage  (View Usage History, newest first)
router.get('/', asyncHandler(async (req, res) => {
  const rows = unwrap(
    await supabase.from('WardrobeUsage').select(`${COLUMNS}, clothing:ClothingItem(${CLOTHING})`).eq('user_id', req.userId)
      .order('worn_date', { ascending: false }).order('created_at', { ascending: false })
  );
  res.json(rows);
}));

// GET /api/usage/summary  (Track When Clothing Is Worn)
router.get('/summary', asyncHandler(async (req, res) => {
  res.json(await usageSummary(req.userId));
}));

// GET /api/usage/rarely-worn?days=30  (View Rarely Worn Items)
router.get('/rarely-worn', asyncHandler(async (req, res) => {
  const raw = req.query.days ?? String(RARELY_WORN_DAYS);
  const days = Number(raw);
  if (!/^\d+$/.test(raw) || days < 1 || days > 365) throw badRequest({ days: 'days must be a whole number from 1 to 365' });
  res.json(rarelyWorn(await usageSummary(req.userId), days));
}));

// POST /api/usage  (Record Clothing Usage)
router.post('/', asyncHandler(async (req, res) => {
  const { errors, values } = validateUsage(req.body);
  if (hasErrors(errors)) throw badRequest(errors);
  await getOwnedClothing(req.userId, values.clothing_id);
  const record = unwrap(await supabase.from('WardrobeUsage').insert({ ...values, user_id: req.userId }).select(COLUMNS).single());
  res.status(201).json(record);
}));

export default router;
