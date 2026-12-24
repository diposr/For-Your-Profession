/**
 * Supabase connection settings, read from public env vars.
 *
 * Both the publishable key (new Supabase dashboards) and the legacy anon key
 * are accepted. These values are safe to expose to the browser — access is
 * enforced by Row Level Security in supabase/migrations. Never put the
 * service-role / secret key in a NEXT_PUBLIC_ variable.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  ""

/**
 * When false, the app runs in the original local-only prototype mode
 * (localStorage, no sign-in) so a deploy without env vars still works.
 */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY)
