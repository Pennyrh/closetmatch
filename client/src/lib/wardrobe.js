import { daysSince } from './format.js';
import { RARELY_WORN_DAYS } from './constants.js';

const NEUTRAL_COLORS = ['white', 'black', 'gray', 'grey', 'navy', 'beige', 'camel', 'brown', 'cream', 'tan', 'denim', 'khaki'];

export function isNeutral(color) {
  return NEUTRAL_COLORS.includes(color.trim().toLowerCase());
}

// Prototype matching rule (Spec 2 does not define one): an item matches when it is
// from a different category AND either color is neutral or both colors are the same.
export function matchReason(item, candidate) {
  if (item.clothing_id === candidate.clothing_id || item.category === candidate.category) return null;
  const a = item.color.trim().toLowerCase();
  const b = candidate.color.trim().toLowerCase();
  if (a === b) return 'Same color';
  if (isNeutral(b)) return `${candidate.color} is a neutral color`;
  if (isNeutral(a)) return `Pairs with your ${item.color.toLowerCase()} item`;
  return null;
}

export function summarizeUsage(items, usage) {
  return items.map((item) => {
    const records = usage.filter((u) => u.clothing_id === item.clothing_id);
    const last = records.map((r) => r.worn_date).sort().at(-1) || null;
    return {
      ...item,
      times_worn: records.length,
      last_worn: last,
      days_since_worn: daysSince(last),
    };
  });
}

export function rarelyWorn(summary, days = RARELY_WORN_DAYS) {
  return summary
    .filter((s) => s.last_worn === null || s.days_since_worn > days)
    .sort((a, b) => {
      if (a.last_worn === null) return b.last_worn === null ? a.name.localeCompare(b.name) : -1;
      if (b.last_worn === null) return 1;
      return b.days_since_worn - a.days_since_worn;
    });
}
