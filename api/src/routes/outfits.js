import { Router } from 'express';
import { supabase } from '../lib/supabase.js';
import { HttpError, asyncHandler, badRequest, notFound, unwrap } from '../lib/http.js';
import { hasErrors, isUuid, validateOutfit } from '../lib/validate.js';
import { getOwnedClothing } from './clothing.js';

const router = Router();
const SELECT = 'outfit_id, user_id, name, created_at, OutfitItem(added_at, ClothingItem(clothing_id, user_id, name, image_url, color, category, size, created_at))';

function shape(outfit) {
  const { OutfitItem: links = [], ...rest } = outfit;
  const items = links
    .filter((l) => l.ClothingItem)
    .sort((a, b) => a.added_at.localeCompare(b.added_at))
    .map((l) => l.ClothingItem);
  return { ...rest, items };
}

export async function listOutfitsWithItems(userId, ids) {
  let query = supabase.from('Outfit').select(SELECT).eq('user_id', userId).order('created_at').order('name');
  if (ids) query = query.in('outfit_id', ids);
  return unwrap(await query).map(shape);
}

export async function getOwnedOutfit(userId, id) {
  if (!isUuid(id)) throw badRequest({ id: 'id must be a valid id' });
  const outfit = unwrap(await supabase.from('Outfit').select(SELECT).eq('user_id', userId).eq('outfit_id', id).maybeSingle());
  if (!outfit) throw notFound('Outfit');
  return shape(outfit);
}

// GET /api/outfits  (View Saved Outfits)
router.get('/', asyncHandler(async (req, res) => {
  res.json(await listOutfitsWithItems(req.userId));
}));

// GET /api/outfits/:id
router.get('/:id', asyncHandler(async (req, res) => {
  res.json(await getOwnedOutfit(req.userId, req.params.id));
}));

// POST /api/outfits  (Create Outfit + Save Outfit)
router.post('/', asyncHandler(async (req, res) => {
  const { errors, values } = validateOutfit(req.body);
  if (hasErrors(errors)) throw badRequest(errors);
  const owned = unwrap(
    await supabase.from('ClothingItem').select('clothing_id').eq('user_id', req.userId).in('clothing_id', values.clothing_ids)
  );
  if (owned.length !== values.clothing_ids.length) throw badRequest({ clothing_ids: 'Every item must be in your closet' });
  const outfit = unwrap(await supabase.from('Outfit').insert({ name: values.name, user_id: req.userId }).select('outfit_id').single());
  const base = Date.now();
  const links = values.clothing_ids.map((clothing_id, i) => ({
    outfit_id: outfit.outfit_id,
    clothing_id,
    added_at: new Date(base + i).toISOString(),
  }));
  const { error } = await supabase.from('OutfitItem').insert(links);
  if (error) {
    await supabase.from('Outfit').delete().eq('outfit_id', outfit.outfit_id);
    throw new HttpError(502, 'Database request failed');
  }
  res.status(201).location(`/api/outfits/${outfit.outfit_id}`).json(await getOwnedOutfit(req.userId, outfit.outfit_id));
}));

// PUT /api/outfits/:id/items/:clothingId  { new_clothing_id }  (Swap/Replace Clothing)
router.put('/:id/items/:clothingId', asyncHandler(async (req, res) => {
  const outfit = await getOwnedOutfit(req.userId, req.params.id);
  const newId = req.body?.new_clothing_id;
  if (!isUuid(newId)) throw badRequest({ new_clothing_id: 'new_clothing_id must be a valid id' });
  if (!outfit.items.some((i) => i.clothing_id === req.params.clothingId)) throw notFound('Outfit item');
  if (outfit.items.some((i) => i.clothing_id === newId)) throw new HttpError(409, 'That item is already in this outfit');
  await getOwnedClothing(req.userId, newId);
  unwrap(
    await supabase.from('OutfitItem').update({ clothing_id: newId }).eq('outfit_id', outfit.outfit_id).eq('clothing_id', req.params.clothingId)
  );
  res.json(await getOwnedOutfit(req.userId, outfit.outfit_id));
}));

// DELETE /api/outfits/:id/items/:clothingId  (Remove Clothing from Outfit; outfit is kept)
router.delete('/:id/items/:clothingId', asyncHandler(async (req, res) => {
  const outfit = await getOwnedOutfit(req.userId, req.params.id);
  if (!outfit.items.some((i) => i.clothing_id === req.params.clothingId)) throw notFound('Outfit item');
  unwrap(await supabase.from('OutfitItem').delete().eq('outfit_id', outfit.outfit_id).eq('clothing_id', req.params.clothingId));
  res.json(await getOwnedOutfit(req.userId, outfit.outfit_id));
}));

export default router;
