// Creates the one Supabase client the whole site uses.
// If config.js is missing or still has placeholders, `supabase` is null and
// pages show a setup notice instead of crashing.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

let cfg = null;
try {
  cfg = await import('./config.js');
} catch {
  cfg = null;
}

export const isConfigured = Boolean(
  cfg &&
    typeof cfg.SUPABASE_URL === 'string' &&
    typeof cfg.SUPABASE_ANON_KEY === 'string' &&
    cfg.SUPABASE_URL.startsWith('https://') &&
    !cfg.SUPABASE_URL.includes('YOUR-PROJECT') &&
    cfg.SUPABASE_ANON_KEY.length > 20 &&
    !cfg.SUPABASE_ANON_KEY.includes('YOUR-PUBLIC')
);

export const supabase = isConfigured
  ? createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;
