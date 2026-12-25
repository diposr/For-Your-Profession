/**
 * Short videos by other creators, shown in the Feed through the platform's
 * official embed player, so the video stays on (and counts for) the creator's
 * own post. FYP never re-uploads these files. Every card credits the creator
 * and links back to the original.
 *
 * To add one: paste the post URL into `url`; the id is parsed from it.
 *   TikTok:  https://www.tiktok.com/@user/video/1234567890123456789
 *   YouTube: https://www.youtube.com/shorts/abc123XYZ_0 (or watch?v=…, youtu.be/…)
 */
export interface FeedVideo {
  /** Stable key, e.g. "da-v1". */
  id: string
  /** Career track id ("data-analyst", …). */
  track: string
  /** Link to the original post. */
  url: string
  title: string
  /** Creator handle or channel name, shown as credit. */
  creator: string
  skillTag: string
}

const VIDEOS: FeedVideo[] = [
  // Creators as published (checked via YouTube oEmbed); titles lightly tidied
  // (typo fixed, hashtag dropped).
  {
    id: "da-v1",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/PmhndCXEbsg",
    title: "Belajar Data Analyst 1 Minggu Pertama",
    creator: "Muhamad Husni Ramadhan",
    skillTag: "Mulai Belajar",
  },
  {
    id: "da-v2",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/hEPcq0wfmRI",
    title: "Alur Belajar Menjadi Data Analyst 2023 | Free",
    creator: "HaloTech Academy",
    skillTag: "Roadmap",
  },
  {
    id: "da-v3",
    track: "data-analyst",
    url: "https://www.youtube.com/shorts/h_j5b8A4LxY",
    title: "Belajar dari Google buat Jadi Data Analyst",
    creator: "Derelaa",
    skillTag: "Sertifikat Google",
  },
]

export type VideoPlatform = "tiktok" | "youtube"

export interface ParsedVideo {
  platform: VideoPlatform
  videoId: string
}

export function parseVideoUrl(url: string): ParsedVideo | null {
  const tiktok = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/)
  if (tiktok) return { platform: "tiktok", videoId: tiktok[1] }
  const youtube = url.match(/(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/)
  if (youtube) return { platform: "youtube", videoId: youtube[1] }
  return null
}

export const EMBED_ORIGIN: Record<VideoPlatform, string> = {
  tiktok: "https://www.tiktok.com",
  youtube: "https://www.youtube-nocookie.com",
}

/**
 * Official embed player URL for in-feed playback: autoplays, loops, hides the
 * player's own controls (the Feed card handles tap-to-pause and sound) and
 * enables the postMessage API. YouTube uses its privacy-enhanced domain.
 */
export function embedUrl({ platform, videoId }: ParsedVideo, { muted }: { muted: boolean }): string {
  const mute = muted ? 1 : 0
  return platform === "tiktok"
    ? `${EMBED_ORIGIN.tiktok}/player/v1/${videoId}?autoplay=1&loop=1&controls=0&progress_bar=1&play_button=0&volume_control=0&fullscreen_button=0&timestamp=0&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=0&mute=${mute}`
    : `${EMBED_ORIGIN.youtube}/embed/${videoId}?autoplay=1&mute=${mute}&loop=1&playlist=${videoId}&controls=0&playsinline=1&rel=0&iv_load_policy=3&disablekb=1&enablejsapi=1`
}

/** Still frame shown until the embed loads (YouTube only). */
export function thumbnailUrl({ platform, videoId }: ParsedVideo): string | null {
  return platform === "youtube" ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : null
}

export function platformLabel(platform: VideoPlatform): string {
  return platform === "tiktok" ? "TikTok" : "YouTube"
}

/** Videos for a track whose URL could be parsed (bad links are skipped). */
export function getVideos(track: string): (FeedVideo & ParsedVideo)[] {
  return VIDEOS.filter((v) => v.track === track).flatMap((v) => {
    const parsed = parseVideoUrl(v.url)
    return parsed ? [{ ...v, ...parsed }] : []
  })
}
