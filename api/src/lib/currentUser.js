import { supabase } from './supabase.js';
import { HttpError, asyncHandler, unwrap } from './http.js';

// Specification 2 has no login or user roles for this version, so the API acts on behalf
// of one configured wardrobe owner (CLOSETMATCH_USER_ID, default: seed user Maya Johnson).
// The browser cannot choose the user; every query below is scoped to req.userId.
export const DEFAULT_USER_ID = '11111111-1111-4111-8111-111111111111';

let cached = null;

export const requireDatabase = (req, res, next) =>
  supabase ? next() : next(new HttpError(503, 'Database is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in api/.env'));

export const currentUser = asyncHandler(async (req, res, next) => {
  const userId = process.env.CLOSETMATCH_USER_ID || DEFAULT_USER_ID;
  if (cached?.user_id !== userId) {
    const user = unwrap(await supabase.from('User').select('user_id, name, email').eq('user_id', userId).maybeSingle());
    if (!user) throw new HttpError(401, 'Configured wardrobe owner does not exist. Run db/02_seed.sql or set CLOSETMATCH_USER_ID');
    cached = user;
  }
  req.user = cached;
  req.userId = cached.user_id;
  next();
});
