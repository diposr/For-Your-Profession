import { NextResponse, type NextRequest } from "next/server"
import {
  DEFAULT_DAILY_LIMIT,
  DEFAULT_GLOBAL_DAILY_LIMIT,
  handleSkillPackRequest,
  MAX_REQUEST_BYTES,
  MemoryUsageStore,
  readLimit,
  type UsageStore,
} from "@/lib/ai/skill-pack-handler"
import { anthropicSkillModel, type SkillModel } from "@/lib/ai/skill-generator"
import { searchYouTube } from "@/lib/youtube"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import { createClient } from "@/lib/supabase/server"

/**
 * POST /api/skills/generate { query, level? } → { ok, pack, remaining }
 *
 * - Needs ANTHROPIC_API_KEY (and optionally YOUTUBE_API_KEY) in the server env.
 *   Neither is ever sent to the browser.
 * - Signed-in users only (Supabase session cookie). Without Supabase, only in
 *   development, as the user "local-dev".
 * - Daily limits per user (FYP_AI_DAILY_LIMIT, default 5) and for the whole
 *   app (FYP_AI_GLOBAL_DAILY_LIMIT, default 300), counted in the database by
 *   the ai_generations migration, or per server instance until it is applied.
 * - JSON bodies only: a cross-site form cannot send application/json without
 *   a CORS preflight, which this route does not allow.
 */
export const runtime = "nodejs"
export const maxDuration = 60

const memoryUsage = new MemoryUsageStore()
const inFlight = new Set<string>()
let warnedMissingUsage = false

type RpcClient = {
  rpc: (fn: string, args?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { code?: string; message: string } | null }>
}

/** Database limiter (security definer functions); falls back to memory if they are missing. */
function databaseUsage(supabase: RpcClient): UsageStore {
  let fallback = false
  const giveUp = (error: { code?: string; message: string }) => {
    fallback = true
    if (!warnedMissingUsage) console.warn("[FYP] AI usage limiter unavailable, using the in-memory limit:", error.code ?? error.message)
    warnedMissingUsage = true
  }
  return {
    async usage(userId, now) {
      if (!fallback) {
        const { data, error } = await supabase.rpc("ai_generation_usage")
        if (!error) {
          const row = (Array.isArray(data) ? data[0] : data) as { user_today?: unknown; all_today?: unknown } | undefined
          return { user: Number(row?.user_today ?? 0), all: Number(row?.all_today ?? 0) }
        }
        giveUp(error)
      }
      return memoryUsage.usage(userId, now)
    },
    async record(userId, result, now) {
      if (!fallback) {
        const { error } = await supabase.rpc("record_ai_generation", { p_kind: "skill_pack", p_result: result })
        if (!error) return
        giveUp(error)
      }
      return memoryUsage.record(userId, result, now)
    },
  }
}

const notConfigured: SkillModel = async () => {
  throw new Error("AI is not configured")
}

export async function POST(request: NextRequest) {
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ ok: false, error: "invalid_request" }, { status: 415 })
  }
  const length = Number(request.headers.get("content-length") ?? 0)
  if (length > MAX_REQUEST_BYTES) return NextResponse.json({ ok: false, error: "invalid_request" }, { status: 413 })

  let body: unknown
  try {
    const text = await request.text()
    if (text.length > MAX_REQUEST_BYTES) return NextResponse.json({ ok: false, error: "invalid_request" }, { status: 413 })
    body = JSON.parse(text)
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_request" }, { status: 400 })
  }

  const aiConfigured = Boolean(process.env.ANTHROPIC_API_KEY)
  let userId: string | null = null
  let usage: UsageStore = memoryUsage
  if (isSupabaseConfigured) {
    const supabase = await createClient()
    const { data } = await supabase.auth.getUser()
    userId = data.user?.id ?? null
    if (userId) usage = databaseUsage(supabase as unknown as RpcClient)
  } else if (process.env.NODE_ENV !== "production") {
    userId = "local-dev"
  }

  const result = await handleSkillPackRequest(body, {
    aiConfigured,
    userId,
    model: aiConfigured ? anthropicSkillModel() : notConfigured,
    usage,
    searchVideos: (query) => searchYouTube(query, { apiKey: process.env.YOUTUBE_API_KEY, max: 3 }),
    limits: {
      perUser: readLimit(process.env.FYP_AI_DAILY_LIMIT, DEFAULT_DAILY_LIMIT, 100),
      global: readLimit(process.env.FYP_AI_GLOBAL_DAILY_LIMIT, DEFAULT_GLOBAL_DAILY_LIMIT, 100_000),
    },
    inFlight,
  })
  return NextResponse.json(result.body, { status: result.status, headers: { "Cache-Control": "no-store" } })
}
