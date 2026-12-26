/**
 * The logic behind POST /api/skills/generate, separate from Next.js so it can
 * be unit tested with fake dependencies.
 *
 * Order of checks: valid input → AI configured → signed in → one request at
 * a time per user → daily limits → generate → videos → record usage.
 *
 * Usage is recorded only after the model ran (a generated pack, or a topic it
 * declined), so a failed call does not use up the learner's daily quota.
 */
import { z } from "zod"
import {
  isNotLearnable,
  normalizeGeneratedPack,
  sanitizeSkillQuery,
  videoQueryOf,
  type GenerateResponse,
  type PackVideo,
} from "@/lib/skill-pack"
import { generateSkillOutput, SKILL_MODEL, type SkillModel } from "@/lib/ai/skill-generator"

export const GenerateRequestSchema = z.object({
  query: z.string().max(200),
  level: z.enum(["nol", "dikit", "lumayan"]).nullable().optional(),
})

export const MAX_REQUEST_BYTES = 2048

export type UsageResult = "generated" | "not_learnable"

export interface UsageStore {
  /** Generations today (Asia/Jakarta) for this user and for everyone. */
  usage(userId: string, now: Date): Promise<{ user: number; all: number }>
  record(userId: string, result: UsageResult, now: Date): Promise<void>
}

export interface GenerateDeps {
  aiConfigured: boolean
  /** Signed-in user id, or null. */
  userId: string | null
  model: SkillModel
  usage: UsageStore
  searchVideos: (query: string) => Promise<PackVideo[]>
  limits: { perUser: number; global: number }
  /** Users with a generation running (per server instance). */
  inFlight: Set<string>
  now?: () => Date
}

export interface HandlerResult {
  status: number
  body: GenerateResponse
}

const fail = (status: number, error: Extract<GenerateResponse, { ok: false }>["error"], message?: string): HandlerResult => ({
  status,
  body: message ? { ok: false, error, message } : { ok: false, error },
})

export async function handleSkillPackRequest(input: unknown, deps: GenerateDeps): Promise<HandlerResult> {
  const parsed = GenerateRequestSchema.safeParse(input)
  if (!parsed.success) return fail(400, "invalid_request")
  const query = sanitizeSkillQuery(parsed.data.query)
  if (query.length < 2) return fail(400, "invalid_request")
  const level = parsed.data.level ?? null

  if (!deps.aiConfigured) return fail(503, "ai_not_configured")
  if (!deps.userId) return fail(401, "login_required")
  const userId = deps.userId

  if (deps.inFlight.has(userId)) return fail(429, "in_progress")
  deps.inFlight.add(userId)
  try {
    const now = deps.now?.() ?? new Date()
    const used = await deps.usage.usage(userId, now)
    if (used.user >= deps.limits.perUser) return fail(429, "daily_limit")
    if (used.all >= deps.limits.global) return fail(503, "global_limit")

    const generated = await generateSkillOutput(deps.model, query, level)
    if (!generated.ok) {
      if (generated.error === "refused") {
        await deps.usage.record(userId, "not_learnable", now)
        return fail(422, "not_learnable")
      }
      if (generated.error === "busy") return fail(503, "ai_busy")
      if (generated.error === "auth") {
        console.error("[FYP] The Anthropic API key was rejected. Check ANTHROPIC_API_KEY.")
        return fail(503, "ai_not_configured")
      }
      return fail(generated.error === "timeout" ? 504 : 502, "ai_failed")
    }

    if (isNotLearnable(generated.output)) {
      await deps.usage.record(userId, "not_learnable", now)
      const result = normalizeGeneratedPack(generated.output, { query, level, createdAt: now, model: SKILL_MODEL, videos: [] })
      const message = !result.ok && result.reason === "not_learnable" ? result.message : ""
      return fail(422, "not_learnable", message || undefined)
    }

    const videos = await deps.searchVideos(videoQueryOf(generated.output, query))
    const result = normalizeGeneratedPack(generated.output, { query, level, createdAt: now, model: SKILL_MODEL, videos })
    if (!result.ok) return fail(502, "ai_failed")

    await deps.usage.record(userId, "generated", now)
    return { status: 200, body: { ok: true, pack: result.pack, remaining: Math.max(0, deps.limits.perUser - used.user - 1) } }
  } finally {
    deps.inFlight.delete(userId)
  }
}

/** Calendar day in Asia/Jakarta (UTC+7, no daylight saving). */
export function jakartaDay(now: Date): string {
  return new Date(now.getTime() + 7 * 3600_000).toISOString().slice(0, 10)
}

/**
 * Fallback limiter used when the ai_generations migration is not applied (or
 * without Supabase in development). Per server instance and lost on restart,
 * so it is a soft limit only; the database limiter is the real one.
 */
export class MemoryUsageStore implements UsageStore {
  private day = ""
  private perUser = new Map<string, number>()
  private all = 0

  private roll(now: Date) {
    const day = jakartaDay(now)
    if (day !== this.day) {
      this.day = day
      this.perUser.clear()
      this.all = 0
    }
  }

  async usage(userId: string, now: Date) {
    this.roll(now)
    return { user: this.perUser.get(userId) ?? 0, all: this.all }
  }

  async record(userId: string, _result: UsageResult, now: Date) {
    this.roll(now)
    this.perUser.set(userId, (this.perUser.get(userId) ?? 0) + 1)
    this.all += 1
  }
}

/** Integer env var within [1, max], else the fallback. */
export function readLimit(raw: string | undefined, fallback: number, max: number): number {
  const n = Number(raw)
  return Number.isInteger(n) && n >= 1 && n <= max ? n : fallback
}

export const DEFAULT_DAILY_LIMIT = 5
export const DEFAULT_GLOBAL_DAILY_LIMIT = 300
