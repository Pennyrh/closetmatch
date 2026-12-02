import { createClient } from '@supabase/supabase-js';

// Server-side only: the service-role key bypasses Row Level Security, so it must never
// be sent to the browser. The React client talks to this API, not to Supabase.
const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;

export const supabase =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;
