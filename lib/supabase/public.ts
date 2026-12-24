import { createClient } from '@supabase/supabase-js'

/**
 * Stateless anon-key client for public, RLS-protected directory reads.
 * Safe to call from server components because anon can only read published rows.
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  )
}
