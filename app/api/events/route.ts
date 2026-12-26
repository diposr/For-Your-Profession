import { NextResponse, type NextRequest } from "next/server"
import { MAX_BODY_BYTES, MAX_EVENTS_PER_REQUEST, parseEvent } from "@/lib/analytics"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

/**
 * Stores product analytics events (see lib/analytics.ts for the whitelist).
 *
 * - Every event is re-validated here; unknown names and properties are dropped.
 * - The user id is never taken from the request: the `analytics_events.user_id`
 *   column defaults to auth.uid() from the session JWT, and RLS rejects rows
 *   that claim another user.
 * - Without Supabase, or before the analytics migration is applied, events
 *   are accepted and discarded, so the app keeps working.
 */
let warnedMissingTable = false

export async function POST(request: NextRequest) {
  const length = Number(request.headers.get("content-length") ?? 0)
  if (length > MAX_BODY_BYTES) return NextResponse.json({ ok: false }, { status: 413 })

  let body: unknown
  try {
    const text = await request.text()
    if (text.length > MAX_BODY_BYTES) return NextResponse.json({ ok: false }, { status: 413 })
    body = JSON.parse(text)
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const raw = (body as { events?: unknown })?.events
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_EVENTS_PER_REQUEST) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  const events = raw.map(parseEvent).filter((e) => e !== null)
  if (!events.length) return NextResponse.json({ ok: false }, { status: 400 })

  if (!isSupabaseConfigured) return NextResponse.json({ ok: true, stored: 0 }, { status: 202 })

  const supabase = await createClient()
  const { error } = await supabase.from("analytics_events").insert(
    events.map((e) => ({ name: e.name, anon_id: e.anonId, props: e.props, client_at: e.at }))
  )
  if (error) {
    const missing = error.code === "42P01" || error.code === "PGRST205" || /does not exist|schema cache/i.test(error.message)
    if (missing) {
      if (!warnedMissingTable) console.warn("[FYP] analytics_events table not found; events are discarded until the migration is applied.")
      warnedMissingTable = true
      return NextResponse.json({ ok: true, stored: 0 }, { status: 202 })
    }
    console.error("[FYP] Storing analytics events failed:", error.code, error.message)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
  return NextResponse.json({ ok: true, stored: events.length }, { status: 202 })
}
