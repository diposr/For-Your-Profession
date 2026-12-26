/**
 * Skill packs: the Feed a learner gets after typing a skill they want to learn.
 *
 * Two sources:
 *  - "ai": lessons and quizzes written by Claude on the server
 *    (app/api/skills/generate), plus YouTube videos found for the skill.
 *  - "curated": FYP's own hand-written lessons and creator videos for the
 *    closest career track. Used when AI is unavailable (no API key, daily limit,
 *    demo mode) and the skill clearly belongs to one of FYP's tracks.
 *
 * Everything that crosses a trust boundary (model output on the server,
 * localStorage and the API response on the client) goes through the schemas
 * and caps in this file, so the Feed only ever renders short, plain-text slides.
 *
 * Pure module: no React, no browser APIs, so it can be unit tested.
 */
import { z } from "zod"
import { CAREER_TRACK_IDS, getCareerContent, type CareerTrackId } from "@/lib/content"
import { getLesson, getQuiz, type Lesson, type LessonSlide, type QuizSlide } from "@/lib/lessons"
import { getVideos, type FeedVideo, type ParsedVideo } from "@/lib/videos"
import { lessonKey, quizKey, videoKey, type FeedSlot } from "@/lib/feed-order"
import { defaultRoleForTrack, isCareerTrack, resolveRole } from "@/lib/roles"
import type { LearnerLevel } from "@/lib/learner"
import type { StorageLike } from "@/lib/learner-persistence"

// ---------------------------------------------------------------------------
// Query
// ---------------------------------------------------------------------------

export const SKILL_QUERY_MAX = 60

/** Trims, collapses spaces, strips control characters and angle brackets, caps the length. */
export function sanitizeSkillQuery(input: unknown): string {
  if (typeof input !== "string") return ""
  return input
    .replace(/[\u0000-\u001f\u007f<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, SKILL_QUERY_MAX)
    .trim()
}

/** Lowercase, accents and punctuation removed (keeps + # / for "c++", "c#", "ui/ux"). */
export function normalizeSkillQuery(input: unknown): string {
  return sanitizeSkillQuery(input)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9+#/ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

/** FNV-1a, 32 bit, as 8 hex chars. An id, not a security measure. */
export function shortHash(input: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, "0")
}

/** Pack id: from the query and creation time, so the search text itself never becomes an id. */
export function packIdFor(query: string, createdAt: Date): string {
  return shortHash(`${normalizeSkillQuery(query)}|${createdAt.toISOString()}`)
}

// ---------------------------------------------------------------------------
// Career track detection (decides whether jobs and tips join the Feed)
// ---------------------------------------------------------------------------

export const TRACK_LABELS: Record<CareerTrackId, string> = {
  "data-analyst": "Data Analyst",
  "ui-ux-designer": "UI/UX Designer",
  "digital-marketing": "Digital Marketing",
  "product-manager": "Product Manager",
}

/** Whole-word keywords per track, matched against the normalized query. */
const TRACK_KEYWORDS: Record<CareerTrackId, readonly string[]> = {
  "data-analyst": [
    "data", "excel", "spreadsheet", "google sheets", "sql", "query", "database", "pivot", "pivot table",
    "vlookup", "xlookup", "dashboard", "power bi", "tableau", "looker", "looker studio", "statistik",
    "statistika", "visualisasi data", "analisis data", "analitik", "pandas", "kpi", "a/b test", "ab testing",
  ],
  "ui-ux-designer": [
    "ui", "ux", "ui/ux", "figma", "wireframe", "wireframing", "prototype", "prototyping", "user research",
    "usability", "usability testing", "user interface", "user experience", "design system", "persona",
    "user flow", "mockup", "desain ui", "desain aplikasi", "desain web", "tipografi", "typography",
  ],
  "digital-marketing": [
    "marketing", "pemasaran", "digital marketing", "seo", "sem", "iklan", "ads", "google ads", "meta ads",
    "facebook ads", "tiktok ads", "social media", "media sosial", "instagram", "konten", "content",
    "content marketing", "copywriting", "branding", "email marketing", "funnel", "influencer", "google analytics",
  ],
  "product-manager": [
    "product manager", "product management", "manajemen produk", "roadmap", "product roadmap", "prd",
    "user story", "agile", "scrum", "okr", "backlog", "prioritas fitur", "prioritization", "mvp",
    "stakeholder", "sprint", "go to market", "product discovery",
  ],
}

/**
 * The career track a skill clearly belongs to, or null. A typed job title
 * ("ui designer") wins; otherwise the track whose keywords cover most of the
 * query (longest keywords count more).
 */
export function detectTrack(query: unknown): CareerTrackId | null {
  const role = resolveRole(query)
  if (role) return role.role.track
  const text = ` ${normalizeSkillQuery(query)} `
  if (!text.trim()) return null
  let best: CareerTrackId | null = null
  let bestScore = 0
  for (const track of CAREER_TRACK_IDS) {
    let score = 0
    for (const keyword of TRACK_KEYWORDS[track]) if (text.includes(` ${keyword} `)) score += keyword.length
    if (score > bestScore) {
      best = track
      bestScore = score
    }
  }
  return best
}

/** Role id for analytics (`role` prop), from a track. */
export function roleOfTrack(track: CareerTrackId | null | undefined): string | undefined {
  return track ? defaultRoleForTrack(track).id : undefined
}

/** Suggestions on the search screen. The ones without a track only work when AI is on. */
export const SKILL_SUGGESTIONS: readonly string[] = [
  "Excel untuk pemula",
  "SQL dasar",
  "Figma",
  "SEO",
  "Copywriting",
  "Product roadmap",
  "Public speaking",
  "Google Analytics",
]

// ---------------------------------------------------------------------------
// Pack shape + validation
// ---------------------------------------------------------------------------

export const PACK_LIMITS = {
  title: 70,
  summary: 240,
  lessonTitle: 70,
  skillTag: 24,
  hook: 160,
  heading: 70,
  body: 420,
  example: 240,
  listItem: 140,
  listItems: 6,
  code: 900,
  codeLines: 16,
  caption: 160,
  slidesMin: 2,
  slidesMax: 6,
  lessonsMin: 2,
  lessonsMax: 5,
  question: 200,
  option: 120,
  optionsMax: 4,
  explain: 300,
  videoTitle: 120,
  channel: 80,
  videosMax: 4,
  reason: 160,
} as const

export type PackSlide = Exclude<LessonSlide, { kind: "quiz" | "tables" }>

export interface PackLesson {
  /** "ai-<pack id>-<n>": a valid activity id (lib/activity.ts), unique per pack. */
  id: string
  title: string
  skillTag: string
  slides: PackSlide[]
  quiz: QuizSlide | null
}

export interface PackVideo {
  videoId: string
  title: string
  channel: string
}

export interface SkillPack {
  v: 1
  id: string
  /** What the learner typed (sanitized). Kept on the device only. */
  query: string
  title: string
  summary: string
  level: LearnerLevel | null
  /** Career track the skill belongs to; null = not one of FYP's tracks (no jobs in the Feed). */
  track: CareerTrackId | null
  source: "ai" | "curated"
  /** AI packs: the generated lessons. Curated packs: empty. */
  lessons: PackLesson[]
  /** Curated packs: FYP lesson ids (lib/lessons.ts). AI packs: empty. */
  curatedLessonIds: string[]
  /** AI packs: YouTube videos found for the skill. */
  videos: PackVideo[]
  /** Curated packs: FYP creator video ids (lib/videos.ts). */
  curatedVideoIds: string[]
  model: string | null
  createdAt: string
}

const PACK_ID_RE = /^[a-f0-9]{8}$/
const AI_LESSON_ID_RE = /^ai-[a-f0-9]{8}-[1-9]$/
const CONTENT_ID_RE = /^[a-z0-9-]{1,80}$/
export const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/
const LEVELS = ["nol", "dikit", "lumayan"] as const

const line = (max: number) => z.string().min(1).max(max)
const optionalLine = (max: number) => z.string().max(max).optional()

const PackSlideSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("hook"), text: line(PACK_LIMITS.hook), sub: optionalLine(PACK_LIMITS.hook) }),
  z.object({
    kind: z.literal("point"),
    heading: line(PACK_LIMITS.heading),
    body: line(PACK_LIMITS.body),
    example: optionalLine(PACK_LIMITS.example),
  }),
  z.object({
    kind: z.literal("list"),
    heading: line(PACK_LIMITS.heading),
    items: z.array(line(PACK_LIMITS.listItem)).min(2).max(PACK_LIMITS.listItems),
    ordered: z.boolean().optional(),
  }),
  z.object({
    kind: z.literal("code"),
    heading: line(PACK_LIMITS.heading),
    code: line(PACK_LIMITS.code),
    caption: optionalLine(PACK_LIMITS.caption),
  }),
])

const QuizSchema = z
  .object({
    kind: z.literal("quiz"),
    question: line(PACK_LIMITS.question),
    options: z.array(line(PACK_LIMITS.option)).min(2).max(PACK_LIMITS.optionsMax),
    answer: z.number().int().min(0),
    explain: z.string().max(PACK_LIMITS.explain),
  })
  .refine((q) => q.answer < q.options.length)

const PackLessonSchema = z.object({
  id: z.string().regex(AI_LESSON_ID_RE),
  title: line(PACK_LIMITS.lessonTitle),
  skillTag: line(PACK_LIMITS.skillTag),
  slides: z.array(PackSlideSchema).min(PACK_LIMITS.slidesMin).max(PACK_LIMITS.slidesMax),
  quiz: QuizSchema.nullable(),
})

const PackVideoSchema = z.object({
  videoId: z.string().regex(YOUTUBE_ID_RE),
  title: line(PACK_LIMITS.videoTitle),
  channel: z.string().max(PACK_LIMITS.channel),
})

export const SkillPackSchema = z
  .object({
    v: z.literal(1),
    id: z.string().regex(PACK_ID_RE),
    query: line(SKILL_QUERY_MAX),
    title: line(PACK_LIMITS.title),
    summary: z.string().max(PACK_LIMITS.summary),
    level: z.enum(LEVELS).nullable(),
    track: z.enum(CAREER_TRACK_IDS).nullable(),
    source: z.enum(["ai", "curated"]),
    lessons: z.array(PackLessonSchema).max(PACK_LIMITS.lessonsMax),
    curatedLessonIds: z.array(z.string().regex(CONTENT_ID_RE)).max(12),
    videos: z.array(PackVideoSchema).max(PACK_LIMITS.videosMax),
    curatedVideoIds: z.array(z.string().regex(CONTENT_ID_RE)).max(12),
    model: z.string().max(40).nullable(),
    createdAt: z.string().datetime(),
  })
  .refine((p) => (p.source === "ai" ? p.lessons.length >= PACK_LIMITS.lessonsMin : p.curatedLessonIds.length >= 1 && p.track !== null))
  .refine((p) => new Set(p.lessons.map((l) => l.id)).size === p.lessons.length)

/** A stored or received pack, or null when anything about it is off. */
export function parseSkillPack(input: unknown): SkillPack | null {
  const result = SkillPackSchema.safeParse(input)
  return result.success ? (result.data as SkillPack) : null
}

// ---------------------------------------------------------------------------
// Model output → pack (server side)
// ---------------------------------------------------------------------------

/** One line of plain text: control characters and runs of spaces collapsed, capped. */
function oneLine(value: unknown, max: number): string {
  if (typeof value !== "string") return ""
  return value
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max)
    .trim()
}

/** Code keeps its line breaks and indentation; everything else is capped. */
function codeBlock(value: unknown): string {
  if (typeof value !== "string") return ""
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, "  ")
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, "")
    .split("\n")
    .slice(0, PACK_LIMITS.codeLines)
    .join("\n")
    .replace(/^\n+|\s+$/g, "")
    .slice(0, PACK_LIMITS.code)
}

const field = (raw: unknown, key: string): unknown => (raw && typeof raw === "object" ? (raw as Record<string, unknown>)[key] : undefined)

function normalizeSlide(raw: unknown): PackSlide | null {
  const kind = field(raw, "kind")
  if (kind === "hook") {
    const text = oneLine(field(raw, "text"), PACK_LIMITS.hook)
    const sub = oneLine(field(raw, "sub"), PACK_LIMITS.hook)
    return text ? { kind, text, ...(sub ? { sub } : {}) } : null
  }
  if (kind === "point") {
    const heading = oneLine(field(raw, "heading"), PACK_LIMITS.heading)
    const body = oneLine(field(raw, "body"), PACK_LIMITS.body)
    const example = oneLine(field(raw, "example"), PACK_LIMITS.example)
    return heading && body ? { kind, heading, body, ...(example ? { example } : {}) } : null
  }
  if (kind === "list") {
    const heading = oneLine(field(raw, "heading"), PACK_LIMITS.heading)
    const rawItems = field(raw, "items")
    const items = (Array.isArray(rawItems) ? rawItems : [])
      .map((item) => oneLine(item, PACK_LIMITS.listItem))
      .filter(Boolean)
      .slice(0, PACK_LIMITS.listItems)
    return heading && items.length >= 2 ? { kind, heading, items } : null
  }
  if (kind === "code") {
    const heading = oneLine(field(raw, "heading"), PACK_LIMITS.heading)
    const code = codeBlock(field(raw, "code"))
    const caption = oneLine(field(raw, "caption"), PACK_LIMITS.caption)
    return heading && code ? { kind, heading, code, ...(caption ? { caption } : {}) } : null
  }
  return null
}

function normalizeQuiz(raw: unknown): QuizSlide | null {
  const question = oneLine(field(raw, "question"), PACK_LIMITS.question)
  const rawOptions = field(raw, "options")
  const answer = field(raw, "answer")
  if (!question || !Array.isArray(rawOptions) || typeof answer !== "number" || !Number.isInteger(answer)) return null
  const options = rawOptions.map((o) => oneLine(o, PACK_LIMITS.option))
  if (options.length < 2 || options.length > PACK_LIMITS.optionsMax || options.some((o) => !o)) return null
  if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) return null
  if (answer < 0 || answer >= options.length) return null
  return { kind: "quiz", question, options, answer, explain: oneLine(field(raw, "explain"), PACK_LIMITS.explain) }
}

export interface PackMeta {
  query: string
  level: LearnerLevel | null
  createdAt: Date
  model: string
  videos: readonly PackVideo[]
}

export type NormalizeResult =
  | { ok: true; pack: SkillPack }
  | { ok: false; reason: "not_learnable"; message: string }
  | { ok: false; reason: "invalid" }

/** The model said the topic is not a learnable skill (or refused it). */
export function isNotLearnable(raw: unknown): boolean {
  return field(raw, "learnable") === false
}

/** Search words the model suggested for videos, or the query itself. */
export function videoQueryOf(raw: unknown, query: string): string {
  return oneLine(field(raw, "videoQuery"), SKILL_QUERY_MAX) || sanitizeSkillQuery(query)
}

/**
 * Turns the model's structured output into a pack. Slides and quizzes that
 * break the rules are dropped one by one; the pack fails only when fewer than
 * two usable lessons remain.
 */
export function normalizeGeneratedPack(raw: unknown, meta: PackMeta): NormalizeResult {
  const query = sanitizeSkillQuery(meta.query)
  if (!query || !raw || typeof raw !== "object") return { ok: false, reason: "invalid" }
  if (isNotLearnable(raw)) {
    return { ok: false, reason: "not_learnable", message: oneLine(field(raw, "reason"), PACK_LIMITS.reason) }
  }

  const id = packIdFor(query, meta.createdAt)
  const rawLessons = field(raw, "lessons")
  const lessons: PackLesson[] = []
  for (const rawLesson of Array.isArray(rawLessons) ? rawLessons : []) {
    if (lessons.length >= PACK_LIMITS.lessonsMax) break
    const title = oneLine(field(rawLesson, "title"), PACK_LIMITS.lessonTitle)
    const rawSlides = field(rawLesson, "slides")
    const slides = (Array.isArray(rawSlides) ? rawSlides : [])
      .map(normalizeSlide)
      .filter((s): s is PackSlide => s !== null)
      .slice(0, PACK_LIMITS.slidesMax)
    if (!title || slides.length < PACK_LIMITS.slidesMin) continue
    lessons.push({
      id: `ai-${id}-${lessons.length + 1}`,
      title,
      skillTag: oneLine(field(rawLesson, "skillTag"), PACK_LIMITS.skillTag) || title.slice(0, PACK_LIMITS.skillTag).trim(),
      slides,
      quiz: normalizeQuiz(field(rawLesson, "quiz")),
    })
  }
  if (lessons.length < PACK_LIMITS.lessonsMin) return { ok: false, reason: "invalid" }

  const modelTrack = field(raw, "track")
  const pack: SkillPack = {
    v: 1,
    id,
    query,
    title: oneLine(field(raw, "title"), PACK_LIMITS.title) || query,
    summary: oneLine(field(raw, "summary"), PACK_LIMITS.summary),
    level: meta.level,
    track: detectTrack(query) ?? (isCareerTrack(modelTrack) ? modelTrack : null),
    source: "ai",
    lessons,
    curatedLessonIds: [],
    videos: normalizeVideos(meta.videos),
    curatedVideoIds: [],
    model: meta.model.slice(0, 40),
    createdAt: meta.createdAt.toISOString(),
  }
  // Same schema the client uses: a pack the server sends always parses there.
  return parseSkillPack(pack) ? { ok: true, pack } : { ok: false, reason: "invalid" }
}

function normalizeVideos(videos: readonly PackVideo[]): PackVideo[] {
  const seen = new Set<string>()
  const out: PackVideo[] = []
  for (const v of videos) {
    if (!YOUTUBE_ID_RE.test(v.videoId) || seen.has(v.videoId)) continue
    const title = oneLine(v.title, PACK_LIMITS.videoTitle)
    if (!title) continue
    seen.add(v.videoId)
    out.push({ videoId: v.videoId, title, channel: oneLine(v.channel, PACK_LIMITS.channel) })
    if (out.length >= PACK_LIMITS.videosMax) break
  }
  return out
}

// ---------------------------------------------------------------------------
// Curated fallback (no AI)
// ---------------------------------------------------------------------------

function overlap(words: readonly string[], text: string): number {
  const haystack = ` ${normalizeSkillQuery(text)} `
  return words.filter((w) => w.length > 1 && haystack.includes(` ${w} `)).length
}

/** Stable: higher overlap with the query first, original order kept on ties. */
function byRelevance<T>(items: readonly T[], words: readonly string[], text: (item: T) => string): T[] {
  return items
    .map((item, index) => ({ item, index, score: overlap(words, text(item)) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((x) => x.item)
}

/**
 * A pack from FYP's own content for the track the skill belongs to, or null
 * when the skill is not part of any track. Lessons that mention the query
 * words come first.
 */
export function curatedPack(rawQuery: string, level: LearnerLevel | null, now: Date = new Date()): SkillPack | null {
  const query = sanitizeSkillQuery(rawQuery)
  const track = detectTrack(query)
  if (!query || !track) return null
  const words = normalizeSkillQuery(query).split(" ")
  const lessons = byRelevance(
    getCareerContent(track).feed.filter((item) => getLesson(item.id)),
    words,
    (item) => `${item.title} ${item.skillTag} ${item.description}`
  ).slice(0, 8)
  if (!lessons.length) return null
  const videos = byRelevance(getVideos(track), words, (v) => `${v.title} ${v.skillTag}`).slice(0, 4)
  const pack: SkillPack = {
    v: 1,
    id: packIdFor(query, now),
    query,
    title: query.charAt(0).toUpperCase() + query.slice(1),
    summary: `Materi kurasi FYP dari jalur ${TRACK_LABELS[track]}.`,
    level,
    track,
    source: "curated",
    lessons: [],
    curatedLessonIds: lessons.map((l) => l.id),
    videos: [],
    curatedVideoIds: videos.map((v) => v.id),
    model: null,
    createdAt: now.toISOString(),
  }
  return parseSkillPack(pack)
}

// ---------------------------------------------------------------------------
// Pack → Feed
// ---------------------------------------------------------------------------

export interface PackLessonView {
  id: string
  title: string
  skillTag: string
  lesson: Lesson
  quiz: QuizSlide | null
}

export type PackVideoView = FeedVideo & ParsedVideo

export function packLessonViews(pack: SkillPack): PackLessonView[] {
  if (pack.source === "ai") {
    return pack.lessons.map((l) => ({ id: l.id, title: l.title, skillTag: l.skillTag, lesson: { slides: l.slides }, quiz: l.quiz }))
  }
  const feed = pack.track ? getCareerContent(pack.track).feed : []
  return pack.curatedLessonIds.flatMap((id) => {
    const item = feed.find((i) => i.id === id)
    const lesson = getLesson(id)
    return item && lesson ? [{ id, title: item.title, skillTag: item.skillTag, lesson, quiz: getQuiz(id) }] : []
  })
}

export function packVideoViews(pack: SkillPack): PackVideoView[] {
  if (pack.source === "ai") {
    return pack.videos.map((v) => ({
      id: `yt-${v.videoId}`,
      track: pack.track ?? "",
      url: `https://www.youtube.com/watch?v=${v.videoId}`,
      title: v.title,
      creator: v.channel || "YouTube",
      skillTag: pack.title.slice(0, PACK_LIMITS.skillTag),
      platform: "youtube",
      videoId: v.videoId,
    }))
  }
  const byId = new Map(getVideos(pack.track ?? "").map((v) => [v.id, v]))
  return pack.curatedVideoIds.flatMap((id) => {
    const video = byId.get(id)
    return video ? [video] : []
  })
}

/**
 * Feed order for a pack: lesson, its quiz, one video, then the next lesson.
 * A quiz always sits right after the lesson it tests. Videos left over after
 * the last lesson close the Feed.
 */
export function packFeedSlots<L extends { id: string }, V extends { id: string }>(
  lessons: readonly L[],
  videos: readonly V[],
  hasQuiz: (lesson: L) => boolean
): FeedSlot<L, V>[] {
  const slots: FeedSlot<L, V>[] = []
  let v = 0
  lessons.forEach((lesson, i) => {
    slots.push({ kind: "lesson", key: lessonKey(lesson.id), lesson })
    if (hasQuiz(lesson)) slots.push({ kind: "quiz", key: quizKey(lesson.id), lesson, afterLessonId: lesson.id })
    if (v < videos.length && i < lessons.length - 1) {
      const video = videos[v++]
      slots.push({ kind: "video", key: videoKey(video.id), video })
    }
  })
  while (v < videos.length) {
    const video = videos[v++]
    slots.push({ kind: "video", key: videoKey(video.id), video })
  }
  return slots
}

/** Feed keys of AI-only cards. They can't be saved: Tersimpan only knows FYP's catalog. */
export function isGeneratedKey(key: string): boolean {
  return /^(quiz-)?ai-/.test(key) || key.startsWith("video-yt-")
}

/** Answers of AI quizzes, for XP (FYP quizzes are looked up in lib/lessons.ts). */
export function packQuizAnswers(packs: readonly SkillPack[]): [string, number][] {
  return packs.flatMap((p) => p.lessons.flatMap((l): [string, number][] => (l.quiz ? [[l.id, l.quiz.answer]] : [])))
}

// ---------------------------------------------------------------------------
// Stored state (per account / browser)
// ---------------------------------------------------------------------------

export const MAX_PACKS = 12
/** `active` value for the learner's career-track Feed. */
export const TRACK_FEED = "track"

export interface SkillPackState {
  /** Newest first. */
  packs: SkillPack[]
  /** Pack id, TRACK_FEED, null (search screen) or undefined (never chosen). */
  active: string | null | undefined
}

export const EMPTY_PACK_STATE: SkillPackState = { packs: [], active: undefined }

export const skillPacksStorageKey = (scope: string) => `fyp-skill-packs:${scope}`

export function readSkillPackState(input: unknown): SkillPackState {
  if (!input || typeof input !== "object") return EMPTY_PACK_STATE
  const raw = input as Record<string, unknown>
  const packs: SkillPack[] = []
  const seen = new Set<string>()
  for (const item of Array.isArray(raw.packs) ? raw.packs : []) {
    const pack = parseSkillPack(item)
    if (!pack || seen.has(pack.id)) continue
    seen.add(pack.id)
    packs.push(pack)
    if (packs.length >= MAX_PACKS) break
  }
  const active =
    raw.active === null ? null : raw.active === TRACK_FEED || (typeof raw.active === "string" && seen.has(raw.active)) ? raw.active : undefined
  return { packs, active }
}

/** Adds (or replaces) a pack, newest first. A pack for the same query and source is replaced. */
export function upsertPack(state: SkillPackState, pack: SkillPack): SkillPackState {
  const q = normalizeSkillQuery(pack.query)
  const rest = state.packs.filter((p) => p.id !== pack.id && !(p.source === pack.source && normalizeSkillQuery(p.query) === q))
  return { packs: [pack, ...rest].slice(0, MAX_PACKS), active: pack.id }
}

export function removePack(state: SkillPackState, id: string): SkillPackState {
  return { packs: state.packs.filter((p) => p.id !== id), active: state.active === id ? null : state.active }
}

/** An existing pack for the same skill. AI packs are preferred; curated ones only when allowed. */
export function findPackByQuery(packs: readonly SkillPack[], query: string, { allowCurated }: { allowCurated: boolean }): SkillPack | null {
  const q = normalizeSkillQuery(query)
  if (!q) return null
  const same = packs.filter((p) => normalizeSkillQuery(p.query) === q)
  return same.find((p) => p.source === "ai") ?? (allowCurated ? same.find((p) => p.source === "curated") ?? null : null)
}

export function readStoredPackState(storage: StorageLike, scope: string): SkillPackState {
  try {
    return readSkillPackState(JSON.parse(storage.getItem(skillPacksStorageKey(scope)) ?? "null"))
  } catch {
    return EMPTY_PACK_STATE
  }
}

export function writeStoredPackState(storage: StorageLike, scope: string, state: SkillPackState): boolean {
  try {
    storage.setItem(skillPacksStorageKey(scope), JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

// ---------------------------------------------------------------------------
// Search typed before signing in (sessionStorage), resumed after sign-in
// ---------------------------------------------------------------------------

export interface PendingSearch {
  query: string
  level: LearnerLevel | null
}

const PENDING_KEY = "fyp-pending-skill-search"

export function writePendingSearch(storage: StorageLike, search: PendingSearch) {
  try {
    storage.setItem(PENDING_KEY, JSON.stringify({ query: sanitizeSkillQuery(search.query), level: search.level }))
  } catch {
    // Storage full or blocked: the learner just types the skill again.
  }
}

/** Reads and clears the pending search. */
export function takePendingSearch(storage: StorageLike): PendingSearch | null {
  try {
    const raw: unknown = JSON.parse(storage.getItem(PENDING_KEY) ?? "null")
    storage.removeItem(PENDING_KEY)
    const query = sanitizeSkillQuery(field(raw, "query"))
    const level = field(raw, "level")
    if (!query) return null
    return { query, level: (LEVELS as readonly unknown[]).includes(level) ? (level as LearnerLevel) : null }
  } catch {
    return null
  }
}

// ---------------------------------------------------------------------------
// API contract (app/api/skills/generate)
// ---------------------------------------------------------------------------

export const GENERATE_ERROR_CODES = [
  "invalid_request",
  "ai_not_configured",
  "login_required",
  "daily_limit",
  "global_limit",
  "in_progress",
  "not_learnable",
  "ai_busy",
  "ai_failed",
] as const

export type GenerateErrorCode = (typeof GENERATE_ERROR_CODES)[number]

export type GenerateResponse =
  | { ok: true; pack: SkillPack; remaining: number | null }
  | { ok: false; error: GenerateErrorCode; message?: string }

export function isGenerateErrorCode(value: unknown): value is GenerateErrorCode {
  return typeof value === "string" && (GENERATE_ERROR_CODES as readonly string[]).includes(value)
}

/** Errors after which FYP's own content is offered instead (when the skill fits a track). */
export const CURATED_FALLBACK_ERRORS: ReadonlySet<string> = new Set([
  "ai_not_configured",
  "daily_limit",
  "global_limit",
  "ai_busy",
  "ai_failed",
  "network",
])

export const SEARCH_MESSAGES: Record<GenerateErrorCode | "network" | "demo" | "no_match", string> = {
  invalid_request: "Tulis nama skill yang mau kamu pelajari, maksimal 60 karakter.",
  ai_not_configured: "AI belum aktif di server ini.",
  login_required: "Masuk dulu untuk membuat feed dengan AI.",
  daily_limit: "Batas skill baru hari ini sudah habis. Coba lagi besok, atau buka feed yang sudah ada.",
  global_limit: "AI FYP sedang ramai hari ini. Coba lagi besok.",
  in_progress: "Feed sebelumnya masih dibuat. Tunggu sebentar.",
  not_learnable: "Topik ini tidak bisa dibuatkan materi belajar. Coba skill lain.",
  ai_busy: "AI sedang sibuk. Coba lagi sebentar lagi.",
  ai_failed: "Materi gagal dibuat. Coba lagi.",
  network: "Tidak bisa terhubung ke server. Cek koneksi kamu.",
  demo: "Mode demo hanya memakai materi kurasi FYP. Coba: Excel, SQL, Figma, SEO, atau Product roadmap.",
  no_match: "Belum ada materi kurasi FYP untuk skill ini.",
}
