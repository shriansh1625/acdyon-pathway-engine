import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

export function createClient(): SupabaseClient {
  if (client) {
    return client;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables');
  }

  if (supabaseUrl.includes('/rest/v1')) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL must be the project URL (e.g. https://xxx.supabase.co), not the REST endpoint',
    );
  }

  client = createBrowserClient(supabaseUrl, supabaseAnonKey);
  return client;
}
