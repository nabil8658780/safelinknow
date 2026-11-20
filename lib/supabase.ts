import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl !== 'https://your-project.supabase.co' &&
  !supabaseUrl.includes('placeholder')
);

interface MemoryLink {
  id: string;
  slug: string;
  original_url: string;
  clicks: number;
  is_active: boolean;
  created_at: string;
}

// Empty in-memory store (no fake demo/sample links)
export const memoryStore: Map<string, MemoryLink> = new Map();

export const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : (null as unknown as SupabaseClient);

export const getServiceSupabase = (): SupabaseClient => {
  if (isSupabaseConfigured) {
    return createClient(supabaseUrl!, supabaseServiceKey!, {
      auth: { persistSession: false },
    });
  }
  return null as unknown as SupabaseClient;
};
