// Copy of what `npm run config` generates as config.js from your .env file.
// Only the PUBLIC anon key belongs here. It is safe in the browser because
// Row Level Security decides what each signed-in user can read and write.
// NEVER put the service_role key in any file under public/.
export const SUPABASE_URL = 'https://YOUR-PROJECT-REF.supabase.co';
export const SUPABASE_ANON_KEY = 'YOUR-PUBLIC-ANON-KEY';
