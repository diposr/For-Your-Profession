import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { SUPABASE_KEY, SUPABASE_URL, isSupabaseConfigured } from "./config"

/**
 * Refreshes the Supabase auth session cookie on each request so Server
 * Components and Server Actions see a valid user. Does not redirect — the
 * app decides what to show for signed-out users, and public portfolio pages
 * must stay reachable without a session.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })
  if (!isSupabaseConfigured) return response

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        )
        Object.entries(headers ?? {}).forEach(([key, value]) =>
          response.headers.set(key, value)
        )
      },
    },
  })

  // Do not put code between client creation and this call: it triggers
  // the token refresh that writes the updated cookies above.
  await supabase.auth.getClaims()

  return response
}
