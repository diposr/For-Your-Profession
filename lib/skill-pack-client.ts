/**
 * Browser side of POST /api/skills/generate. The pack in the response is
 * validated again here (parseSkillPack) before it is stored or shown.
 */
import { isGenerateErrorCode, parseSkillPack, type GenerateErrorCode, type SkillPack } from "@/lib/skill-pack"
import type { LearnerLevel } from "@/lib/learner"

export type SkillRequestResult =
  | { ok: true; pack: SkillPack; remaining: number | null }
  | { ok: false; error: GenerateErrorCode | "network" | "aborted"; message?: string }

export async function requestSkillPack(
  query: string,
  level: LearnerLevel | null,
  { signal, fetchImpl = fetch }: { signal?: AbortSignal; fetchImpl?: typeof fetch } = {}
): Promise<SkillRequestResult> {
  let response: Response
  try {
    response = await fetchImpl("/api/skills/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, level }),
      signal,
      cache: "no-store",
    })
  } catch (error) {
    return { ok: false, error: (error as Error)?.name === "AbortError" ? "aborted" : "network" }
  }
  const json = (await response.json().catch(() => null)) as Record<string, unknown> | null
  if (json?.ok === true) {
    const pack = parseSkillPack(json.pack)
    if (!pack) return { ok: false, error: "ai_failed" }
    return { ok: true, pack, remaining: typeof json.remaining === "number" ? json.remaining : null }
  }
  const message = typeof json?.message === "string" ? json.message.slice(0, 160) : undefined
  return { ok: false, error: isGenerateErrorCode(json?.error) ? json.error : "ai_failed", ...(message ? { message } : {}) }
}
