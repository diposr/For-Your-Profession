/**
 * Video search for skill packs through the official YouTube Data API v3
 * (search.list). Server only: the key is read from YOUTUBE_API_KEY and never
 * reaches the browser. Videos are played with YouTube's own embed player
 * (lib/videos.ts embedUrl), so views stay on the creator's channel.
 *
 * Quota: one search costs 100 units of the default 10,000 per day, so a pack
 * makes exactly one search call.
 *
 * Never throws: on any failure (no key, timeout, quota, bad response) the
 * pack is simply built without videos.
 */
import { z } from "zod"
import { YOUTUBE_ID_RE, type PackVideo } from "@/lib/skill-pack"

const SEARCH_ENDPOINT = "https://www.googleapis.com/youtube/v3/search"

const SearchResponseSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.object({ videoId: z.string().optional() }).passthrough(),
        snippet: z.object({ title: z.string(), channelTitle: z.string().optional() }).passthrough(),
      })
    )
    .optional(),
})

const ENTITIES: Record<string, string> = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " }

/** search.list returns HTML-escaped titles ("Belajar SQL &amp; Excel"). */
export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10)
      return Number.isFinite(n) && n > 31 && n < 0x110000 ? String.fromCodePoint(n) : ""
    }
    return ENTITIES[code.toLowerCase()] ?? match
  })
}

export function youtubeSearchUrl(query: string, apiKey: string, max: number): string {
  const params = new URLSearchParams({
    part: "snippet",
    type: "video",
    q: query,
    maxResults: String(max),
    videoEmbeddable: "true",
    videoSyndicated: "true",
    safeSearch: "strict",
    relevanceLanguage: "id",
    regionCode: "ID",
    videoDuration: "short",
    key: apiKey,
  })
  return `${SEARCH_ENDPOINT}?${params}`
}

/** Valid videos from a search.list response; anything malformed is skipped. */
export function parseYouTubeSearch(json: unknown): PackVideo[] {
  const parsed = SearchResponseSchema.safeParse(json)
  if (!parsed.success) return []
  const seen = new Set<string>()
  const out: PackVideo[] = []
  for (const item of parsed.data.items ?? []) {
    const videoId = item.id.videoId
    if (!videoId || !YOUTUBE_ID_RE.test(videoId) || seen.has(videoId)) continue
    const title = decodeEntities(item.snippet.title).trim()
    if (!title) continue
    seen.add(videoId)
    out.push({ videoId, title, channel: decodeEntities(item.snippet.channelTitle ?? "").trim() })
  }
  return out
}

export async function searchYouTube(
  query: string,
  {
    apiKey,
    max = 3,
    timeoutMs = 5000,
    fetchImpl = fetch,
  }: { apiKey: string | undefined; max?: number; timeoutMs?: number; fetchImpl?: typeof fetch }
): Promise<PackVideo[]> {
  const q = query.trim()
  if (!apiKey || !q) return []
  try {
    const response = await fetchImpl(youtubeSearchUrl(q, apiKey, max), {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { Accept: "application/json" },
      cache: "no-store",
    })
    if (!response.ok) {
      // 403 = quota exceeded or key restricted; the key itself is never logged.
      console.warn(`[FYP] YouTube search failed with status ${response.status}`)
      return []
    }
    return parseYouTubeSearch(await response.json()).slice(0, max)
  } catch (error) {
    console.warn("[FYP] YouTube search failed:", (error as Error)?.name ?? "error")
    return []
  }
}
