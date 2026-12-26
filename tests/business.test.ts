import { describe, test } from "node:test"
import assert from "node:assert/strict"
import {
  EMPTY_ACTIVITY,
  MAX_SAVED,
  completeLesson,
  isSaved,
  reachMilestone,
  readActivity,
  readStoredActivity,
  recordChallenge,
  toggleSaved,
  writeStoredActivity,
} from "@/lib/activity"
import { skillProgress, studiedSkillSet, progressSummary } from "@/lib/skill-progress"
import { getChallenge, gradeChallenge, parseNumberInput, challengesForTrack } from "@/lib/challenge"
import {
  CHECKOUT_ENABLED,
  DEFAULT_PACK_PRICES,
  FREE_BENEFITS,
  JOB_READY_PACK,
  accessLevel,
  canUseBenefit,
  entitlementStatus,
  normalizeCohortCode,
  parsePriceOptions,
  type Entitlement,
} from "@/lib/billing"
import {
  EVENT_NAMES,
  RESERVED_EVENTS,
  attributionFromParams,
  attributionProps,
  isReturnVisit,
  makeReferralCode,
  parseEvent,
  sanitizeProps,
} from "@/lib/analytics"
import { migrateTab } from "@/lib/tabs"
import { getQuiz } from "@/lib/lessons"

const NOW = new Date("2026-12-26T10:00:00Z")

describe("learning activity", () => {
  test("save, unsave, newest first", () => {
    let a = toggleSaved(EMPTY_ACTIVITY, "job", "sample-da-ecommerce", NOW)
    a = toggleSaved(a, "content", "da-1", new Date("2026-12-26T11:00:00Z"))
    assert.deepEqual(a.saved.map((s) => s.key), ["da-1", "sample-da-ecommerce"])
    assert.equal(isSaved(a, "job", "sample-da-ecommerce"), true)
    assert.equal(isSaved(a, "content", "sample-da-ecommerce"), false)
    a = toggleSaved(a, "job", "sample-da-ecommerce")
    assert.equal(isSaved(a, "job", "sample-da-ecommerce"), false)
  })

  test("invalid keys are ignored and the list is capped", () => {
    assert.equal(toggleSaved(EMPTY_ACTIVITY, "job", "<script>"), EMPTY_ACTIVITY)
    let a = EMPTY_ACTIVITY
    for (let i = 0; i < MAX_SAVED + 5; i++) a = toggleSaved(a, "content", `item-${i}`, NOW)
    assert.equal(a.saved.length, MAX_SAVED)
  })

  test("lesson completion and milestones happen once", () => {
    const a = completeLesson(EMPTY_ACTIVITY, "da-1")
    assert.equal(completeLesson(a, "da-1"), a)
    const m = reachMilestone(a, "feed_activated", NOW)!
    assert.ok(m.milestones.feed_activated)
    assert.equal(reachMilestone(m, "feed_activated"), null)
  })

  test("challenge keeps the best score and the first completion date", () => {
    let a = recordChallenge(EMPTY_ACTIVITY, "wc-da-1", 2, 3, NOW)
    a = recordChallenge(a, "wc-da-1", 1, 3, new Date("2026-12-27T10:00:00Z"))
    assert.deepEqual(a.challenges["wc-da-1"], { completedAt: NOW.toISOString(), correct: 2, graded: 3 })
    assert.equal(recordChallenge(a, "wc-da-1", 5, 3), a, "correct > graded is rejected")
  })

  test("stored data is validated field by field", () => {
    const parsed = readActivity({
      completedLessons: ["da-1", "da-1", "BAD ID", 7],
      saved: [
        { key: "da-2", kind: "content", savedAt: NOW.toISOString() },
        { key: "da-2", kind: "content", savedAt: NOW.toISOString() },
        { key: "x", kind: "video", savedAt: NOW.toISOString() },
      ],
      challenges: { "wc-da-1": { completedAt: NOW.toISOString(), correct: 4, graded: 3 } },
      milestones: { feed_activated: "yesterday", first_lesson_completed: NOW.toISOString() },
    })
    assert.deepEqual(parsed.completedLessons, ["da-1"])
    assert.equal(parsed.saved.length, 1)
    assert.deepEqual(parsed.challenges, {})
    assert.deepEqual(Object.keys(parsed.milestones), ["first_lesson_completed"])
    assert.deepEqual(readActivity("nope"), EMPTY_ACTIVITY)
  })

  test("storage round trip per account scope", () => {
    const data = new Map<string, string>()
    const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: () => {} }
    const a = completeLesson(EMPTY_ACTIVITY, "da-3")
    assert.equal(writeStoredActivity(storage, "user-1", a), true)
    assert.deepEqual(readStoredActivity(storage, "user-1"), a)
    assert.deepEqual(readStoredActivity(storage, "user-2"), EMPTY_ACTIVITY)
  })
})

describe("skill progress keeps evidence types apart", () => {
  test("a finished lesson is 'studied', not 'quiz passed', and nothing is 'demonstrated'", () => {
    const activity = completeLesson(EMPTY_ACTIVITY, "da-1")
    const progress = skillProgress("data-analyst", [], activity, {})
    const sql = progress.find((p) => p.competency.id === "sql")!
    assert.equal(sql.studied, true)
    assert.equal(sql.quizPassed, false)
    assert.equal(sql.practiced, false)
    assert.ok(progress.every((p) => p.demonstrated === false))
  })

  test("a correct quiz answer marks quiz passed; a wrong one does not", () => {
    const quiz = getQuiz("da-1")!
    const right = skillProgress("data-analyst", [], EMPTY_ACTIVITY, { "da-1": quiz.answer })
    assert.equal(right.find((p) => p.competency.id === "sql")!.quizPassed, true)
    const wrong = skillProgress("data-analyst", [], EMPTY_ACTIVITY, { "da-1": (quiz.answer + 1) % quiz.options.length })
    assert.equal(wrong.find((p) => p.competency.id === "sql")!.quizPassed, false)
  })

  test("the mini challenge counts as practice for its competencies", () => {
    const activity = recordChallenge(EMPTY_ACTIVITY, "wc-da-1", 3, 3, NOW)
    const progress = skillProgress("data-analyst", [], activity, {})
    assert.equal(progress.find((p) => p.competency.id === "business-recommendations")!.practiced, true)
    assert.equal(progress.find((p) => p.competency.id === "sql")!.practiced, false)
    assert.ok(studiedSkillSet(progress).has("business-recommendations"))
  })

  test("summary counts", () => {
    const activity = recordChallenge(completeLesson(EMPTY_ACTIVITY, "da-1"), "wc-da-1", 2, 3, NOW)
    const progress = skillProgress("data-analyst", [], activity, {})
    const s = progressSummary("data-analyst", progress, activity, {})
    assert.equal(s.lessonsDone, 1)
    assert.ok(s.lessonsTotal >= 7)
    assert.equal(s.challengesDone, 1)
    assert.equal(s.skillsTotal, 13)
  })
})

describe("mini work challenge", () => {
  const challenge = getChallenge("wc-da-1")!

  test("only Data Analyst has a challenge for now", () => {
    assert.equal(challengesForTrack("data-analyst").length, 1)
    assert.equal(challengesForTrack("ui-ux-designer").length, 0)
  })

  test("the expected AOV matches the data in the table", () => {
    const dec = challenge.data.at(-1)!
    const aov = (dec.revenueMillions * 1_000_000) / dec.orders / 1000
    assert.ok(Math.abs(aov - 85) <= 1, `AOV ${aov}`)
  })

  test("number input accepts Indonesian formats", () => {
    assert.equal(parseNumberInput("85"), 85)
    assert.equal(parseNumberInput("85,5"), 85.5)
    assert.equal(parseNumberInput("Rp 85 rb", "ribu rupiah"), 85)
    assert.equal(parseNumberInput("85.000", "ribu rupiah"), 85)
    assert.equal(parseNumberInput("1.140"), 1140)
    assert.equal(parseNumberInput("delapan puluh"), null)
    assert.equal(parseNumberInput(""), null)
  })

  test("grading: choices and numbers graded, the written recommendation is not", () => {
    const full = gradeChallenge(challenge, {
      trend: 1,
      aov: "85",
      chart: 1,
      recommendation: "Cek kenapa pesanan turun sejak September, lalu uji promo untuk pelanggan lama.",
    })
    assert.equal(full.correct, 3)
    assert.equal(full.graded, 3)
    assert.equal(full.complete, true)
    assert.equal(full.perQuestion.find((q) => q.id === "recommendation")!.correct, null)

    const partial = gradeChallenge(challenge, { trend: 0, aov: "120", chart: 1, recommendation: "naikkan" })
    assert.equal(partial.correct, 1)
    assert.equal(partial.complete, false, "recommendation too short")
  })
})

describe("billing and entitlements", () => {
  const ent = (over: Partial<Entitlement>): Entitlement => ({
    id: "e1",
    type: "job_ready_pack",
    status: "active",
    source: "beta_grant",
    startsAt: "2026-12-20T00:00:00Z",
    expiresAt: "2027-01-03T00:00:00Z",
    cohortId: null,
    ...over,
  })

  test("no checkout: the pack cannot be bought and none of its benefits look usable", () => {
    assert.equal(CHECKOUT_ENABLED, false)
    assert.equal(JOB_READY_PACK.durationDays, 14)
    assert.ok(JOB_READY_PACK.benefits.every((b) => b.available === false))
    assert.ok(JOB_READY_PACK.benefits.every((b) => !canUseBenefit(b, [ent({})], NOW)), "even with an active pack")
    assert.ok(FREE_BENEFITS.every((b) => canUseBenefit(b, [], NOW)))
  })

  test("price options come from config, invalid values fall back to the defaults", () => {
    assert.deepEqual(parsePriceOptions(undefined), [...DEFAULT_PACK_PRICES])
    assert.deepEqual(parsePriceOptions("39000, 19000,19000"), [19000, 39000])
    assert.deepEqual(parsePriceOptions("abc,-5,0.5"), [...DEFAULT_PACK_PRICES])
  })

  test("entitlement status is computed from dates, not only the stored flag", () => {
    assert.equal(entitlementStatus(ent({}), NOW), "active")
    assert.equal(entitlementStatus(ent({ expiresAt: "2026-12-25T00:00:00Z" }), NOW), "expired")
    assert.equal(entitlementStatus(ent({ startsAt: "2027-01-01T00:00:00Z" }), NOW), "expired")
    assert.equal(entitlementStatus(ent({ status: "revoked" }), NOW), "revoked")
    assert.equal(entitlementStatus(ent({ expiresAt: null }), NOW), "active")
  })

  test("access level: campus > pack > free", () => {
    assert.equal(accessLevel([], NOW), "free")
    assert.equal(accessLevel([ent({})], NOW), "job_ready_pack")
    assert.equal(accessLevel([ent({}), ent({ id: "e2", type: "campus_access", source: "campus" })], NOW), "campus_access")
    assert.equal(accessLevel([ent({ status: "revoked" })], NOW), "free")
  })

  test("cohort codes are normalized and validated", () => {
    assert.equal(normalizeCohortCode(" trilogi-2027 "), "TRILOGI-2027")
    assert.equal(normalizeCohortCode("abc"), null)
    assert.equal(normalizeCohortCode("DROP TABLE;"), null)
    assert.equal(normalizeCohortCode(null), null)
  })
})

describe("analytics", () => {
  test("all events from the brief are defined; checkout events are reserved", () => {
    const expected = [
      "landing_viewed",
      "signup_completed",
      "referral_received",
      "job_goal_created",
      "onboarding_completed",
      "feed_activated",
      "first_lesson_completed",
      "skill_searched",
      "skill_feed_generated",
      "lesson_started",
      "lesson_completed",
      "quiz_submitted",
      "work_challenge_started",
      "work_challenge_completed",
      "job_card_viewed",
      "job_saved",
      "apply_clicked",
      "job_ready_pack_viewed",
      "pricing_option_selected",
      "checkout_started",
      "purchase_completed",
      "campus_invitation_used",
      "cohort_joined",
      "cohort_activated",
      "user_returned",
    ]
    assert.deepEqual([...EVENT_NAMES].sort(), [...expected].sort())
    assert.deepEqual([...RESERVED_EVENTS].sort(), ["checkout_started", "purchase_completed"])
  })

  test("properties: only allowed keys and short identifiers; free text and emails are dropped", () => {
    const props = sanitizeProps({
      role: "data-analyst",
      content_id: "da-1",
      score: 2,
      sponsored: false,
      channel: "someone@example.com",
      campaign: "kata kata bebas dengan spasi",
      password: "hunter2",
      cv: "isi cv",
      job_id: "x".repeat(65),
    })
    assert.deepEqual(props, { role: "data-analyst", content_id: "da-1", score: 2, sponsored: false })
  })

  test("events: unknown names and bad anonymous ids are rejected", () => {
    const anonId = "0b9f7a2e-4c1d-4e8a-9f3b-2a6c5d7e8f90"
    assert.equal(parseEvent({ name: "lesson_started", anonId, props: { content_id: "da-1" } })?.name, "lesson_started")
    assert.equal(parseEvent({ name: "drop_table", anonId }), null)
    assert.equal(parseEvent({ name: "lesson_started", anonId: "user@example.com" }), null)
    assert.equal(parseEvent(null), null)
  })

  test("first-touch attribution from the landing URL; the campus code never goes into events", () => {
    const a = attributionFromParams(new URLSearchParams("utm_source=Instagram&utm_campaign=Trilogi Jan&ref=abc123&campus=TRILOGI-2027"))
    assert.deepEqual(a, { channel: "instagram", campaign: "trilogi-jan", referral_code: "abc123", campus_code: "TRILOGI-2027" })
    assert.deepEqual(attributionProps(a), { channel: "instagram", campaign: "trilogi-jan", referral_code: "abc123" })
    assert.equal(attributionFromParams(new URLSearchParams("ref=abc123")).channel, "referral")
  })

  test("referral codes are random, short and safe; return visits are by calendar day", () => {
    const code = makeReferralCode(() => 0.5)
    assert.match(code, /^[a-z2-9]{8}$/)
    assert.equal(isReturnVisit("2026-12-25", "2026-12-26"), true)
    assert.equal(isReturnVisit("2026-12-26", "2026-12-26"), false)
    assert.equal(isReturnVisit(null, "2026-12-26"), false)
  })
})

describe("tabs", () => {
  test("the old Quest tab opens Progres; unknown tabs are rejected", () => {
    assert.equal(migrateTab("quest"), "progress")
    assert.equal(migrateTab("saved"), "profile", "Tersimpan moved into Profil")
    assert.equal(migrateTab("feed"), "feed")
    assert.equal(migrateTab("job-portal"), null)
  })
})
