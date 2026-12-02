import { Router } from 'express';
import { supabase } from '../lib/supabase.js';
import { asyncHandler, badRequest, unwrap } from '../lib/http.js';
import { hasErrors, validatePlan } from '../lib/validate.js';
import { getOwnedOutfit, listOutfitsWithItems } from './outfits.js';

const router = Router();
const COLUMNS = 'plan_id, user_id, outfit_id, planned_date, occasion, created_at';

// GET /api/plans  (View Planned Outfits, soonest first, undated plans last)
router.get('/', asyncHandler(async (req, res) => {
  const plans = unwrap(
    await supabase.from('OutfitPlan').select(COLUMNS).eq('user_id', req.userId)
      .order('planned_date', { ascending: true, nullsFirst: false }).order('created_at')
  );
  const outfits = await listOutfitsWithItems(req.userId, [...new Set(plans.map((p) => p.outfit_id))]);
  const byId = Object.fromEntries(outfits.map((o) => [o.outfit_id, o]));
  res.json(plans.map((p) => ({ ...p, outfit: byId[p.outfit_id] })));
}));

// POST /api/plans  (Plan an Outfit + Choose Date/Occasion)
router.post('/', asyncHandler(async (req, res) => {
  const { errors, values } = validatePlan(req.body);
  if (hasErrors(errors)) throw badRequest(errors);
  await getOwnedOutfit(req.userId, values.outfit_id);
  const plan = unwrap(await supabase.from('OutfitPlan').insert({ ...values, user_id: req.userId }).select(COLUMNS).single());
  res.status(201).json(plan);
}));

export default router;
