import { createClient } from '@supabase/supabase-js';

// Public publishable Supabase client configuration (secured by Postgres RLS policies)
const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://tlvsdozqmfeupzevrmrf.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_ToJmfxTI6YpDZI07JUiLbw_fBJGZFFa';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
