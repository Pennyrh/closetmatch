// In-memory implementation of the ClosetMatch service used during the mock-data stage.
import * as seed from '../data/mockData.js';
import { matchReason, summarizeUsage, rarelyWorn } from '../lib/wardrobe.js';

const db = {
  users: structuredClone(seed.users),
  clothing: structuredClone(seed.clothingItems),
  outfits: structuredClone(seed.outfits),
  outfitItems: structuredClone(seed.outfitItems),
  plans: structuredClone(seed.outfitPlans),
  usage: structuredClone(seed.wardrobeUsage),
};

const uid = seed.DEMO_USER_ID;
const delay = (value) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), 50));
const now = () => new Date().toISOString();
const notFound = (what) => Promise.reject(new Error(`${what} not found`));

const myClothing = () => db.clothing.filter((c) => c.user_id === uid);
const findClothing = (id) => myClothing().find((c) => c.clothing_id === id);
const findOutfit = (id) => db.outfits.find((o) => o.outfit_id === id && o.user_id === uid);

function withItems(outfit) {
  const items = db.outfitItems
    .filter((oi) => oi.outfit_id === outfit.outfit_id)
    .map((oi) => db.clothing.find((c) => c.clothing_id === oi.clothing_id))
    .filter(Boolean);
  return { ...outfit, items };
}

export const mockService = {
  getCurrentUser: () => delay(db.users.find((u) => u.user_id === uid)),

  listClothing: ({ category } = {}) =>
    delay(myClothing().filter((c) => !category || c.category === category)),

  getClothing(id) {
    const item = findClothing(id);
    if (!item) return notFound('Clothing item');
    const [summary] = summarizeUsage([item], db.usage);
    const outfits = db.outfitItems
      .filter((oi) => oi.clothing_id === id)
      .map((oi) => findOutfit(oi.outfit_id))
      .filter(Boolean)
      .map(({ outfit_id, name }) => ({ outfit_id, name }));
    return delay({ ...summary, outfits });
  },

  createClothing(values) {
    const item = { ...values, clothing_id: crypto.randomUUID(), user_id: uid, created_at: now() };
    db.clothing.push(item);
    return delay(item);
  },

  updateClothing(id, values) {
    const item = findClothing(id);
    if (!item) return notFound('Clothing item');
    Object.assign(item, values);
    return delay(item);
  },

  deleteClothing(id, { replacementId } = {}) {
    if (!findClothing(id)) return notFound('Clothing item');
    const affected = db.outfitItems.filter((oi) => oi.clothing_id === id);
    for (const link of affected) {
      const alreadyThere = db.outfitItems.some(
        (oi) => oi.outfit_id === link.outfit_id && oi.clothing_id === replacementId
      );
      if (replacementId && !alreadyThere) link.clothing_id = replacementId;
    }
    db.outfitItems = db.outfitItems.filter((oi) => oi.clothing_id !== id);
    db.usage = db.usage.filter((u) => u.clothing_id !== id);
    db.clothing = db.clothing.filter((c) => c.clothing_id !== id);
    return delay({ deleted: id, outfits_updated: affected.length });
  },

  getMatches(id) {
    const item = findClothing(id);
    if (!item) return notFound('Clothing item');
    const matches = myClothing()
      .map((c) => ({ ...c, reason: matchReason(item, c) }))
      .filter((c) => c.reason);
    return delay({ item, matches });
  },

  listOutfits: () => delay(db.outfits.filter((o) => o.user_id === uid).map(withItems)),

  getOutfit(id) {
    const outfit = findOutfit(id);
    return outfit ? delay(withItems(outfit)) : notFound('Outfit');
  },

  createOutfit({ name, clothing_ids }) {
    const outfit = { outfit_id: crypto.randomUUID(), user_id: uid, name: name.trim(), created_at: now() };
    db.outfits.push(outfit);
    for (const clothing_id of clothing_ids) {
      db.outfitItems.push({ outfit_item_id: crypto.randomUUID(), outfit_id: outfit.outfit_id, clothing_id, added_at: now() });
    }
    return delay(withItems(outfit));
  },

  swapOutfitItem(outfitId, oldId, newId) {
    const outfit = findOutfit(outfitId);
    if (!outfit) return notFound('Outfit');
    const link = db.outfitItems.find((oi) => oi.outfit_id === outfitId && oi.clothing_id === oldId);
    if (!link) return notFound('Outfit item');
    if (db.outfitItems.some((oi) => oi.outfit_id === outfitId && oi.clothing_id === newId))
      return Promise.reject(new Error('That item is already in this outfit.'));
    link.clothing_id = newId;
    link.added_at = now();
    return delay(withItems(outfit));
  },

  removeOutfitItem(outfitId, clothingId) {
    const outfit = findOutfit(outfitId);
    if (!outfit) return notFound('Outfit');
    db.outfitItems = db.outfitItems.filter((oi) => !(oi.outfit_id === outfitId && oi.clothing_id === clothingId));
    return delay(withItems(outfit));
  },

  listPlans() {
    const plans = db.plans
      .filter((p) => p.user_id === uid)
      .map((p) => ({ ...p, outfit: withItems(findOutfit(p.outfit_id)) }))
      .sort((a, b) => (a.planned_date || '9999').localeCompare(b.planned_date || '9999'));
    return delay(plans);
  },

  createPlan({ outfit_id, planned_date, occasion }) {
    if (!findOutfit(outfit_id)) return notFound('Outfit');
    const plan = { plan_id: crypto.randomUUID(), user_id: uid, outfit_id, planned_date: planned_date || null, occasion: occasion?.trim() || null, created_at: now() };
    db.plans.push(plan);
    return delay(plan);
  },

  listUsage() {
    const records = db.usage
      .filter((u) => u.user_id === uid)
      .map((u) => ({ ...u, clothing: findClothing(u.clothing_id) }))
      .sort((a, b) => b.worn_date.localeCompare(a.worn_date));
    return delay(records);
  },

  recordUsage({ clothing_id, worn_date, notes }) {
    if (!findClothing(clothing_id)) return notFound('Clothing item');
    const record = { usage_id: crypto.randomUUID(), user_id: uid, clothing_id, worn_date, notes: notes?.trim() || null, created_at: now() };
    db.usage.push(record);
    return delay(record);
  },

  getUsageSummary: () => delay(summarizeUsage(myClothing(), db.usage)),

  getRarelyWorn: (days) => delay(rarelyWorn(summarizeUsage(myClothing(), db.usage), days)),
};
