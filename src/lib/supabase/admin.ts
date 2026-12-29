import { createClient } from '@supabase/supabase-js';

import type { Database } from '@/types/database';

import { getSupabasePublicConfig, getSupabaseServiceRoleKey } from './config';

export function createSupabaseAdminClient() {
  const { url } = getSupabasePublicConfig();
  const serviceRoleKey = getSupabaseServiceRoleKey();

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
