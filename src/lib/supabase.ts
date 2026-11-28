import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://srnbuosnuxabgavfdhkx.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_XZJggKMe6UaMPxESksru_w_N-s5vmp7';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('placeholder') &&
  !supabaseUrl.includes('your-project-id')
);

// Connected client for local and production Vercel builds
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
