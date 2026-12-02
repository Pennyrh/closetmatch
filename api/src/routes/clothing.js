import { Router } from 'express';
import { supabase } from '../lib/supabase.js';
import { asyncHandler, badRequest, notFound, unwrap } from '../lib/http.js';
import { CATEGORIES, hasErrors, isUuid, validateClothing } from '../lib/validate.js';
import { matchReason, summarizeUsage } from '../lib/wardrobe.js';

const router = Router();
const COLUMNS = 'clothing_id, user_id, name, image_url, color, category, size, created_at';

export async function getOwnedClothing(userId, id) {
  if (!isUuid(id)) throw badRequest({ id: 'id must be a valid id' });
  const item = unwrap(await supabase.from('ClothingItem').select(COLUMNS).eq('user_id', userId).eq('clothing_id', id).maybeSingle());
  if (!item) throw notFound('Clothing item');
  return item;
}

// GET /api/clothing?category=Shirts  (View Clothing, Organize/Filter by Category)
router.get('/', asyncHandler(async (req, res) => {
  const { category } = req.query;
  if (category !== undefined && !CATEGORIES.includes(category))
    throw badRequest({ category: `category must be one of ${CATEGORIES.join(', ')}` });
  let query = supabase.from('ClothingItem').select(COLUMNS).eq('user_id', req.userId).order('created_at').order('name');
  if (category) query = query.eq('category', category);
  res.json(unwrap(await query));
}));

// GET /api/clothing/:id  (Clothing Details: includes usage summary and outfits using it)
router.get('/:id', asyncHandler(async (req, res) => {
  const item = await getOwnedClothing(req.userId, req.params.id);
  const [usage, links] = await Promise.all([
    supabase.from('WardrobeUsage').select('clothing_id, worn_date').eq('user_id', req.userId).eq('clothing_id', item.clothing_id),
    supabase.from('OutfitItem').select('Outfit!inner(outfit_id, name, user_id)').eq('clothing_id', item.clothing_id).eq('Outfit.user_id', req.userId),
  ]);
  const [summary] = summarizeUsage([item], unwrap(usage));
  const outfits = unwrap(links).map(({ Outfit }) => ({ outfit_id: Outfit.outfit_id, name: Outfit.name }));
  res.json({ ...summary, outfits });
}));

// GET /api/clothing/:id/matches  (Find Matches)
router.get('/:id/matches', asyncHandler(async (req, res) => {
  const item = await getOwnedClothing(req.userId, req.params.id);
  const all = unwrap(await supabase.from('ClothingItem').select(COLUMNS).eq('user_id', req.userId).order('created_at'));
  const matches = all.map((c) => ({ ...c, reason: matchReason(item, c) })).filter((c) => c.reason);
  res.json({ item, matches });
}));

// POST /api/clothing  (Add Clothing)
router.post('/', asyncHandler(async (req, res) => {
  const { errors, values } = validateClothing(req.body);
  if (hasErrors(errors)) throw badRequest(errors);
  const item = unwrap(await supabase.from('ClothingItem').insert({ ...values, user_id: req.userId }).select(COLUMNS).single());
  res.status(201).location(`/api/clothing/${item.clothing_id}`).json(item);
}));

// PATCH /api/clothing/:id  (Edit Clothing)
router.patch('/:id', asyncHandler(async (req, res) => {
  await getOwnedClothing(req.userId, req.params.id);
  const { errors, values } = validateClothing(req.body, { partial: true });
  if (hasErrors(errors)) throw badRequest(errors);
  const item = unwrap(
    await supabase.from('ClothingItem').update(values).eq('user_id', req.userId).eq('clothing_id', req.params.id).select(COLUMNS).single()
  );
  res.json(item);
}));

// DELETE /api/clothing/:id?replacement_id=...
// Saved outfits are never deleted: links are moved to the replacement item when one is
// given, otherwise only the item's OutfitItem links are removed (FK cascade).
router.delete('/:id', asyncHandler(async (req, res) => {
  const item = await getOwnedClothing(req.userId, req.params.id);
  const { replacement_id: replacementId } = req.query;
  if (replacementId !== undefined) {
    if (replacementId === item.clothing_id) throw badRequest({ replacement_id: 'replacement must be a different item' });
    await getOwnedClothing(req.userId, replacementId);
  }
  const links = unwrap(await supabase.from('OutfitItem').select('outfit_item_id, outfit_id').eq('clothing_id', item.clothing_id));
  let replaced = 0;
  if (replacementId && links.length) {
    const taken = unwrap(
      await supabase.from('OutfitItem').select('outfit_id').eq('clothing_id', replacementId).in('outfit_id', links.map((l) => l.outfit_id))
    ).map((l) => l.outfit_id);
    const movable = links.filter((l) => !taken.includes(l.outfit_id)).map((l) => l.outfit_item_id);
    if (movable.length) {
      unwrap(await supabase.from('OutfitItem').update({ clothing_id: replacementId }).in('outfit_item_id', movable));
      replaced = movable.length;
    }
  }
  unwrap(await supabase.from('ClothingItem').delete().eq('user_id', req.userId).eq('clothing_id', item.clothing_id));
  res.json({ deleted: item.clothing_id, outfits_affected: links.length, outfits_replaced: replaced });
}));

export default router;
