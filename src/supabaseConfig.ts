// Supabase Connection Configuration
// Get these credentials from your free Supabase project dashboard (Settings -> API)
// If these are blank, the game will run in offline/simulated MMORPG mode out of the box.

export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').trim();
export const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = (): boolean => {
  return SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0;
};
