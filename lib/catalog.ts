/**
 * Content catalog: one metadata shape for everything the Feed can show, built
 * from the existing sources (lib/content.ts lessons, lib/lessons*.ts quizzes,
 * lib/videos.ts creator videos, lib/career-tips.ts, lib/challenge.ts).
 *
 * The sources stay where they are; this layer adds what the job-first Feed
 * needs: category, target role, competencies, difficulty, duration, source,
 * publication status and availability. Job listings have their own schema
 * (lib/jobs.ts).
 *
 * Pure module: no React, no browser APIs, so it can be unit tested.
 */
import { tipsForTrack } from "@/lib/career-tips"
import { challengesForTrack } from "@/lib/challenge"
import { competenciesOfContent } from "@/lib/competencies"
import { CAREER_TRACK_IDS, getCareerContent, type CareerTrackId } from "@/lib/content"
import { contentTier, lessonKey, quizKey, videoKey } from "@/lib/feed-order"
import { getLesson, getQuiz, lessonSeconds } from "@/lib/lessons"
import { getVideos } from "@/lib/videos"

export type FeedCategory = "learn" | "practice" | "jobs" | "tips"

export const CATEGORY_LABELS: Record<FeedCategory, string> = {
  learn: "Belajar",
  practice: "Latihan",
  jobs: "Lowongan",
  tips: "Tips Karier",
}

export type CatalogKind = "lesson" | "quiz" | "video" | "tip" | "challenge"
export type Difficulty = "pemula" | "menengah" | "lanjut"

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  pemula: "Pemula",
  menengah: "Menengah",
  lanjut: "Lanjut",
}

export interface CatalogEntry {
  /** Feed card key (stable; Quest tasks and saved items point at it). */
  key: string
  /** Id in its source module ("da-1", "da-v3", "tip-da-1", "wc-da-1"). */
  contentId: string
  kind: CatalogKind
  category: FeedCategory
  title: string
  description: string
  track: CareerTrackId
  competencies: readonly string[]
  difficulty: Difficulty
  /** Human label, e.g. "± 1 menit", "1 soal". */
  duration: string
  source: { kind: "fyp" | "creator"; name: string; url: string | null }
  /** Original post for creator videos (played through the official embed). */
  mediaUrl: string | null
  status: "published" | "draft"
  /** "coming-soon" items must never look playable. */
  availability: "available" | "coming-soon"
}

const TIER_DIFFICULTY: Record<1 | 2 | 3, Difficulty> = { 1: "pemula", 2: "menengah", 3: "lanjut" }

const minutes = (seconds: number) => `± ${Math.max(1, Math.round(seconds / 60))} menit`

function buildTrack(track: CareerTrackId): CatalogEntry[] {
  const content = getCareerContent(track)
  const entries: CatalogEntry[] = []
  for (const item of content.feed) {
    const lesson = getLesson(item.id)
    const difficulty = TIER_DIFFICULTY[contentTier(item.id)]
    entries.push({
      key: lessonKey(item.id),
      contentId: item.id,
      kind: "lesson",
      category: "learn",
      title: item.title,
      description: item.description,
      track,
      competencies: competenciesOfContent(item.id),
      difficulty,
      duration: lesson ? minutes(lessonSeconds(lesson)) : item.duration,
      source: { kind: "fyp", name: "FYP Learning", url: null },
      mediaUrl: null,
      status: "published",
      availability: lesson ? "available" : "coming-soon",
    })
    if (getQuiz(item.id)) {
      entries.push({
        key: quizKey(item.id),
        contentId: item.id,
        kind: "quiz",
        category: "practice",
        title: `Kuis: ${item.title}`,
        description: "Satu soal untuk cek pemahaman materi.",
        track,
        competencies: competenciesOfContent(item.id),
        difficulty,
        duration: "1 soal",
        source: { kind: "fyp", name: "FYP Learning", url: null },
        mediaUrl: null,
        status: "published",
        availability: "available",
      })
    }
  }
  for (const video of getVideos(track)) {
    entries.push({
      key: videoKey(video.id),
      contentId: video.id,
      kind: "video",
      category: "learn",
      title: video.title,
      description: `Video pendek oleh ${video.creator}`,
      track,
      competencies: competenciesOfContent(video.id),
      difficulty: TIER_DIFFICULTY[contentTier(video.id)],
      duration: "Video pendek",
      source: { kind: "creator", name: video.creator, url: video.url },
      mediaUrl: video.url,
      status: "published",
      availability: "available",
    })
  }
  for (const tip of tipsForTrack(track)) {
    entries.push({
      key: tip.id,
      contentId: tip.id,
      kind: "tip",
      category: "tips",
      title: tip.title,
      description: tip.points[0] ?? "",
      track,
      competencies: tip.competencies,
      difficulty: "pemula",
      duration: "± 1 menit",
      source: { kind: "fyp", name: "FYP Learning", url: null },
      mediaUrl: null,
      status: "published",
      availability: "available",
    })
  }
  for (const challenge of challengesForTrack(track)) {
    entries.push({
      key: challenge.id,
      contentId: challenge.id,
      kind: "challenge",
      category: "practice",
      title: challenge.title,
      description: "Tantangan kerja mini dengan data fiktif.",
      track,
      competencies: challenge.competencies,
      difficulty: "pemula",
      duration: `± ${challenge.estimatedMinutes} menit`,
      source: { kind: "fyp", name: "FYP Learning", url: null },
      mediaUrl: null,
      status: "published",
      availability: "available",
    })
  }
  return entries
}

const cache = new Map<CareerTrackId, CatalogEntry[]>()

export function catalogForTrack(track: string): CatalogEntry[] {
  const id = (CAREER_TRACK_IDS as readonly string[]).includes(track) ? (track as CareerTrackId) : "data-analyst"
  if (!cache.has(id)) cache.set(id, buildTrack(id))
  return cache.get(id)!
}

/** Finds any catalog item by its Feed key, across tracks (saved items may be from an earlier target). */
export function catalogEntry(key: string): CatalogEntry | null {
  for (const track of CAREER_TRACK_IDS) {
    const hit = catalogForTrack(track).find((e) => e.key === key)
    if (hit) return hit
  }
  return null
}

/** Published, available FYP content that teaches each competency (for the skill map). */
export function contentByCompetency(track: string): Map<string, CatalogEntry[]> {
  const map = new Map<string, CatalogEntry[]>()
  for (const entry of catalogForTrack(track)) {
    if (entry.status !== "published" || entry.availability !== "available") continue
    for (const id of entry.competencies) map.set(id, [...(map.get(id) ?? []), entry])
  }
  return map
}
