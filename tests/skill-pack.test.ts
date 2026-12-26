import { describe, test } from "node:test"
import assert from "node:assert/strict"
import {
  curatedPack,
  detectTrack,
  EMPTY_PACK_STATE,
  findPackByQuery,
  isGeneratedKey,
  MAX_PACKS,
  normalizeGeneratedPack,
  normalizeSkillQuery,
  packFeedSlots,
  packIdFor,
  packLessonViews,
  packQuizAnswers,
  packVideoViews,
  parseSkillPack,
  readSkillPackState,
  removePack,
  sanitizeSkillQuery,
  SKILL_QUERY_MAX,
  takePendingSearch,
  TRACK_FEED,
  upsertPack,
  writePendingSearch,
  type SkillPack,
} from "@/lib/skill-pack"
import { registerQuizAnswers, quizAnswerOf, quizRegistryVersion } from "@/lib/quiz-registry"
import { getLesson } from "@/lib/lessons"
import { readActivity } from "@/lib/activity"
import { sanitizeProps } from "@/lib/analytics"

const NOW = new Date("2026-12-26T03:00:00.000Z")

/** A well-formed model reply (what Claude returns through structured output). */
function modelOutput(overrides: Record<string, unknown> = {}) {
  const lesson = (n: number) => ({
    title: `Materi ${n}`,
    skillTag: "Excel",
    slides: [
      { kind: "hook", text: `Pemantik ${n}`, sub: "" },
      { kind: "point", heading: "Konsep", body: "Penjelasan singkat.", example: "" },
      { kind: "list", heading: "Langkah", items: ["Satu", "Dua", "Tiga"] },
      { kind: "code", heading: "Rumus", code: "=SUM(A1:A10)", caption: "" },
    ],
    quiz: { question: `Soal ${n}?`, options: ["A", "B", "C", "D"], answer: n % 4, explain: "Karena begitu." },
  })
  return {
    learnable: true,
    reason: "",
    title: "Excel untuk Pemula",
    summary: "Kuasai dasar Excel untuk kerja kantor.",
    track: "none",
    videoQuery: "tutorial excel pemula",
    lessons: [lesson(1), lesson(2), lesson(3), lesson(4)],
    ...overrides,
  }
}

const META = { query: "excel untuk pemula", level: "nol" as const, createdAt: NOW, model: "claude-haiku-5-5", videos: [] }

function aiPack(overrides: Partial<Parameters<typeof normalizeGeneratedPack>[1]> = {}): SkillPack {
  const result = normalizeGeneratedPack(modelOutput(), { ...META, ...overrides })
  assert.ok(result.ok, "fixture pack should be valid")
  return result.pack
}

describe("skill query", () => {
  test("sanitize trims, strips control characters and angle brackets, caps the length", () => {
    assert.equal(sanitizeSkillQuery("  Excel\n\t<b>dasar</b>  "), "Excel b dasar /b")
    assert.equal(sanitizeSkillQuery(42), "")
    assert.equal(sanitizeSkillQuery("x".repeat(200)).length, SKILL_QUERY_MAX)
  })

  test("normalize lowercases, drops accents and punctuation, keeps c++ / c# / ui/ux", () => {
    assert.equal(normalizeSkillQuery("  Café   Latte!! "), "cafe latte")
    assert.equal(normalizeSkillQuery("C++ & C#"), "c++ c#")
    assert.equal(normalizeSkillQuery("UI/UX"), "ui/ux")
  })

  test("pack ids depend on the query and time, never contain the query text", () => {
    const a = packIdFor("Excel", NOW)
    assert.match(a, /^[a-f0-9]{8}$/)
    assert.equal(a, packIdFor("  excel ", NOW))
    assert.notEqual(a, packIdFor("Excel", new Date(NOW.getTime() + 1)))
  })
})

describe("detectTrack", () => {
  test("maps skills to FYP's career tracks", () => {
    assert.equal(detectTrack("Excel untuk pemula"), "data-analyst")
    assert.equal(detectTrack("SQL dasar"), "data-analyst")
    assert.equal(detectTrack("Figma"), "ui-ux-designer")
    assert.equal(detectTrack("UI/UX"), "ui-ux-designer")
    assert.equal(detectTrack("SEO"), "digital-marketing")
    assert.equal(detectTrack("Copywriting"), "digital-marketing")
    assert.equal(detectTrack("Product roadmap"), "product-manager")
  })

  test("job titles win, unrelated skills have no track", () => {
    assert.equal(detectTrack("ui designer"), "ui-ux-designer")
    assert.equal(detectTrack("Public speaking"), null)
    assert.equal(detectTrack("memasak rendang"), null)
    assert.equal(detectTrack(""), null)
  })
})

describe("normalizeGeneratedPack", () => {
  test("builds a valid pack with activity-safe lesson ids", () => {
    const pack = aiPack()
    assert.equal(pack.source, "ai")
    assert.equal(pack.lessons.length, 4)
    assert.equal(pack.level, "nol")
    assert.equal(pack.track, "data-analyst", "detected from the query even when the model says none")
    for (const [i, lesson] of pack.lessons.entries()) {
      assert.equal(lesson.id, `ai-${pack.id}-${i + 1}`)
      assert.match(lesson.id, /^[a-z0-9-]{1,80}$/)
      assert.ok(lesson.quiz)
    }
    // Lesson ids are valid for the activity store (completed lessons survive a reload)
    assert.deepEqual(readActivity({ completedLessons: [pack.lessons[0].id] }).completedLessons, [pack.lessons[0].id])
    // ... and for analytics content_id (no free text: an id, not the query)
    assert.deepEqual(sanitizeProps({ content_id: pack.lessons[0].id }), { content_id: pack.lessons[0].id })
    assert.ok(parseSkillPack(JSON.parse(JSON.stringify(pack))))
  })

  test("empty optional fields are dropped, not stored as empty strings", () => {
    const [hook, point, list, code] = aiPack().lessons[0].slides
    assert.deepEqual(hook, { kind: "hook", text: "Pemantik 1" })
    assert.deepEqual(point, { kind: "point", heading: "Konsep", body: "Penjelasan singkat." })
    assert.deepEqual(list, { kind: "list", heading: "Langkah", items: ["Satu", "Dua", "Tiga"] })
    assert.deepEqual(code, { kind: "code", heading: "Rumus", code: "=SUM(A1:A10)" })
  })

  test("caps text, slides and lessons; drops broken slides and quizzes one by one", () => {
    const raw = modelOutput()
    const lessons = raw.lessons as ReturnType<typeof modelOutput>["lessons"]
    lessons[0].slides.push(
      { kind: "point", heading: "", body: "no heading", example: "" },
      { kind: "tables", heading: "x" } as never,
      { kind: "point", heading: "Panjang", body: "kata ".repeat(300), example: "" }
    )
    lessons[1].quiz = { question: "Soal?", options: ["A", "A", "B"], answer: 0, explain: "" }
    lessons[2].quiz = { question: "Soal?", options: ["A", "B"], answer: 5, explain: "" }
    lessons.push(...[5, 6, 7].map(() => ({ ...lessons[3] })))
    const result = normalizeGeneratedPack({ ...raw, title: "T".repeat(500) }, META)
    assert.ok(result.ok)
    const { pack } = result
    assert.equal(pack.lessons.length, 5)
    assert.equal(pack.title.length, 70)
    assert.equal(pack.lessons[0].slides.length, 5, "the empty point and the tables slide are dropped")
    const long = pack.lessons[0].slides[4]
    assert.ok(long.kind === "point" && long.body.length <= 420)
    assert.equal(pack.lessons[1].quiz, null, "duplicate options")
    assert.equal(pack.lessons[2].quiz, null, "answer out of range")
  })

  test("code keeps line breaks but is capped at 16 lines", () => {
    const raw = modelOutput()
    ;(raw.lessons as ReturnType<typeof modelOutput>["lessons"])[0].slides[3] = {
      kind: "code",
      heading: "SQL",
      code: Array.from({ length: 30 }, (_, i) => `  SELECT ${i}`).join("\r\n"),
      caption: "",
    }
    const result = normalizeGeneratedPack(raw, META)
    assert.ok(result.ok)
    const slide = result.pack.lessons[0].slides[3]
    assert.ok(slide.kind === "code")
    assert.equal(slide.code.split("\n").length, 16)
    assert.ok(slide.code.startsWith("  SELECT 0"))
  })

  test("not learnable and unusable replies are reported, never turned into a pack", () => {
    const refused = normalizeGeneratedPack({ learnable: false, reason: "Topik berbahaya.", lessons: [] }, META)
    assert.deepEqual(refused, { ok: false, reason: "not_learnable", message: "Topik berbahaya." })
    assert.deepEqual(normalizeGeneratedPack({ ...modelOutput(), lessons: [modelOutput().lessons[0]] }, META), { ok: false, reason: "invalid" })
    assert.deepEqual(normalizeGeneratedPack(null, META), { ok: false, reason: "invalid" })
    assert.deepEqual(normalizeGeneratedPack(modelOutput(), { ...META, query: "   " }), { ok: false, reason: "invalid" })
  })

  test("the model's track is used only when the query has none, and only if it is a real track", () => {
    assert.equal(aiPack({ query: "public speaking" }).track, null)
    const withTrack = normalizeGeneratedPack(modelOutput({ track: "product-manager" }), { ...META, query: "public speaking" })
    assert.ok(withTrack.ok && withTrack.pack.track === "product-manager")
    const bogus = normalizeGeneratedPack(modelOutput({ track: "astronaut" }), { ...META, query: "public speaking" })
    assert.ok(bogus.ok && bogus.pack.track === null)
  })

  test("videos: valid YouTube ids only, deduplicated, at most 4", () => {
    const videos = [
      { videoId: "abcdefghijk", title: "Satu", channel: "Kanal" },
      { videoId: "abcdefghijk", title: "Dobel", channel: "Kanal" },
      { videoId: "bad id", title: "Rusak", channel: "" },
      ...["bbbbbbbbbbb", "ccccccccccc", "ddddddddddd", "eeeeeeeeeee"].map((videoId) => ({ videoId, title: "V", channel: "" })),
    ]
    const pack = aiPack({ videos })
    assert.deepEqual(
      pack.videos.map((v) => v.videoId),
      ["abcdefghijk", "bbbbbbbbbbb", "ccccccccccc", "ddddddddddd"]
    )
  })
})

describe("parseSkillPack (stored data and API responses)", () => {
  test("rejects tampered packs", () => {
    const pack = aiPack()
    assert.equal(parseSkillPack({ ...pack, id: "../../x" }), null)
    assert.equal(parseSkillPack({ ...pack, source: "admin" }), null)
    assert.equal(parseSkillPack({ ...pack, lessons: [pack.lessons[0]] }), null, "an AI pack needs two lessons")
    const badQuiz = { ...pack.lessons[0], quiz: { ...pack.lessons[0].quiz!, answer: 9 } }
    assert.equal(parseSkillPack({ ...pack, lessons: [badQuiz, ...pack.lessons.slice(1)] }), null)
    const html = { ...pack.lessons[0], slides: [{ kind: "html", html: "<script>" }, ...pack.lessons[0].slides] }
    assert.equal(parseSkillPack({ ...pack, lessons: [html, ...pack.lessons.slice(1)] }), null)
    assert.equal(parseSkillPack({ ...pack, lessons: [pack.lessons[0], pack.lessons[0]] }), null, "duplicate lesson ids")
  })
})

describe("curated packs (no AI)", () => {
  test("a track skill gets FYP lessons, relevant ones first", () => {
    const pack = curatedPack("SQL dasar", null, NOW)
    assert.ok(pack)
    assert.equal(pack.source, "curated")
    assert.equal(pack.track, "data-analyst")
    assert.ok(pack.curatedLessonIds.length >= 2)
    for (const id of pack.curatedLessonIds) assert.ok(getLesson(id), `${id} is playable`)
    const views = packLessonViews(pack)
    assert.equal(views.length, pack.curatedLessonIds.length)
    assert.match(`${views[0].title} ${views[0].skillTag}`, /SQL/i, "the SQL lesson comes first")
    assert.ok(packVideoViews(pack).every((v) => v.platform === "youtube" || v.platform === "tiktok"))
  })

  test("skills outside FYP's tracks have no curated pack", () => {
    assert.equal(curatedPack("Public speaking", null, NOW), null)
    assert.equal(curatedPack("", null, NOW), null)
  })
})

describe("pack Feed", () => {
  test("order: lesson, its quiz, a video; leftover videos close the Feed", () => {
    const L = [{ id: "l1" }, { id: "l2" }, { id: "l3" }]
    const V = [{ id: "v1" }, { id: "v2" }, { id: "v3" }, { id: "v4" }]
    const keys = packFeedSlots(L, V, (l) => l.id !== "l2").map((s) => s.key)
    assert.deepEqual(keys, ["l1", "quiz-l1", "video-v1", "l2", "video-v2", "l3", "quiz-l3", "video-v3", "video-v4"])
    assert.deepEqual(
      packFeedSlots(L, [], () => true).map((s) => s.key),
      ["l1", "quiz-l1", "l2", "quiz-l2", "l3", "quiz-l3"]
    )
  })

  test("AI videos play through YouTube's embed and AI cards are marked as not savable", () => {
    const pack = aiPack({ videos: [{ videoId: "abcdefghijk", title: "Belajar Excel", channel: "Kanal" }] })
    const [video] = packVideoViews(pack)
    assert.equal(video.platform, "youtube")
    assert.equal(video.url, "https://www.youtube.com/watch?v=abcdefghijk")
    assert.equal(video.creator, "Kanal")
    assert.ok(isGeneratedKey(pack.lessons[0].id))
    assert.ok(isGeneratedKey(`quiz-${pack.lessons[0].id}`))
    assert.ok(isGeneratedKey(`video-${video.id}`))
    assert.ok(!isGeneratedKey("da-1") && !isGeneratedKey("quiz-da-1") && !isGeneratedKey("video-da-v1"))
  })

  test("AI quiz answers count for XP once registered", () => {
    const pack = aiPack()
    const [id, answer] = packQuizAnswers([pack])[0]
    assert.equal(id, pack.lessons[0].id)
    assert.equal(quizAnswerOf(id), null)
    const before = quizRegistryVersion()
    registerQuizAnswers(packQuizAnswers([pack]))
    assert.equal(quizAnswerOf(id), answer)
    assert.equal(quizRegistryVersion(), before + 1)
    registerQuizAnswers(packQuizAnswers([pack]))
    assert.equal(quizRegistryVersion(), before + 1, "no change, no re-render")
    assert.equal(quizAnswerOf("da-1") !== null, true, "FYP quizzes still come from lib/lessons")
  })
})

describe("stored pack state", () => {
  test("upsert puts the newest first, opens it, replaces the same query and caps the list", () => {
    let state = EMPTY_PACK_STATE
    const first = aiPack()
    state = upsertPack(state, first)
    assert.equal(state.active, first.id)
    const again = aiPack({ createdAt: new Date(NOW.getTime() + 1000), query: "Excel untuk Pemula!" })
    state = upsertPack(state, again)
    assert.deepEqual(state.packs.map((p) => p.id), [again.id], "same skill, same source: replaced")
    const curated = curatedPack("excel untuk pemula", null, NOW)!
    state = upsertPack(state, curated)
    assert.equal(state.packs.length, 2, "a curated pack does not replace the AI one")
    for (let i = 0; i < 20; i++) state = upsertPack(state, aiPack({ query: `skill ${i}`, createdAt: new Date(NOW.getTime() + i) }))
    assert.equal(state.packs.length, MAX_PACKS)
    assert.equal(state.packs[0].query, "skill 19")
  })

  test("remove closes the pack if it was open", () => {
    const pack = aiPack()
    const state = removePack(upsertPack(EMPTY_PACK_STATE, pack), pack.id)
    assert.deepEqual(state, { packs: [], active: null })
  })

  test("read drops bad packs and unknown active values", () => {
    const pack = aiPack()
    assert.deepEqual(readSkillPackState({ packs: [pack, { junk: true }, pack], active: pack.id }), { packs: [pack], active: pack.id })
    assert.equal(readSkillPackState({ packs: [pack], active: "deadbeef" }).active, undefined)
    assert.equal(readSkillPackState({ packs: [], active: TRACK_FEED }).active, TRACK_FEED)
    assert.equal(readSkillPackState({ packs: [], active: null }).active, null)
    assert.deepEqual(readSkillPackState("nope"), EMPTY_PACK_STATE)
  })

  test("findPackByQuery prefers AI packs; curated ones only when allowed", () => {
    const ai = aiPack()
    const curated = curatedPack("Excel untuk pemula", null, NOW)!
    assert.equal(findPackByQuery([curated, ai], " EXCEL untuk pemula ", { allowCurated: false })?.id, ai.id)
    assert.equal(findPackByQuery([curated], "excel untuk pemula", { allowCurated: false }), null)
    assert.equal(findPackByQuery([curated], "excel untuk pemula", { allowCurated: true })?.id, curated.id)
    assert.equal(findPackByQuery([ai], "", { allowCurated: true }), null)
  })

  test("a search typed before sign-in survives once, then is cleared", () => {
    const store = new Map<string, string>()
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    }
    writePendingSearch(storage, { query: "  Figma <dasar> ", level: "dikit" })
    assert.deepEqual(takePendingSearch(storage), { query: "Figma dasar", level: "dikit" })
    assert.equal(takePendingSearch(storage), null)
    storage.setItem("fyp-pending-skill-search", JSON.stringify({ query: "SEO", level: "expert" }))
    assert.deepEqual(takePendingSearch(storage), { query: "SEO", level: null })
  })
})
