import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js"
import { SUPABASE_KEY, SUPABASE_URL } from "./config"

/**
 * Cookie-less, session-less client for public pages.
 * It always runs as the anonymous role, so a signed-in owner viewing their
 * own public page sees exactly what a recruiter sees — never private rows.
 */
export function createPublicClient(): SupabaseClient {
  return createSupabaseClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}
