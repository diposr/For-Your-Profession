import { describe, test } from "node:test"
import assert from "node:assert/strict"
import { firstName, greetingFor, recommendedSkills, TREND_SOURCES, TRENDING_SKILLS } from "@/lib/skill-discovery"
import { CAREER_TRACK_IDS } from "@/lib/content"
import { detectTrack, sanitizeSkillQuery, SKILL_QUERY_MAX } from "@/lib/skill-pack"

describe("trending skills", () => {
  test("every trending skill is a valid query with a reason and a source exists", () => {
    assert.ok(TRENDING_SKILLS.length >= 6)
    const queries = new Set<string>()
    for (const skill of TRENDING_SKILLS) {
      assert.equal(sanitizeSkillQuery(skill.query), skill.query, skill.query)
      assert.ok(skill.query.length >= 2 && skill.query.length <= SKILL_QUERY_MAX)
      assert.ok(skill.why.length > 10, `${skill.query} says why it is trending`)
      assert.ok(!queries.has(skill.query.toLowerCase()), `${skill.query} is listed once`)
      queries.add(skill.query.toLowerCase())
    }
    assert.ok(TREND_SOURCES.length >= 2)
    for (const source of TREND_SOURCES) assert.match(source.url, /^https:\/\//)
  })

  test("at least some trending skills have FYP content, so demo mode still shows the row", () => {
    assert.ok(TRENDING_SKILLS.some((s) => detectTrack(s.query) !== null))
  })
})

describe("recommended skills", () => {
  test("without a track: one starter per career track", () => {
    const rec = recommendedSkills(null)
    assert.equal(rec.title, "Mulai dari sini")
    assert.deepEqual([...rec.items.map((s) => s.track)].sort(), [...CAREER_TRACK_IDS].sort())
  })

  test("with a track: that track's skills only", () => {
    for (const track of CAREER_TRACK_IDS) {
      const rec = recommendedSkills(track)
      assert.equal(rec.title, "Rekomendasi untukmu")
      assert.ok(rec.items.length >= 3)
      for (const skill of rec.items) assert.equal(skill.track, track)
    }
  })

  test("every recommendation maps back to its own track, so the curated feed works without AI", () => {
    const all = [recommendedSkills(null), ...CAREER_TRACK_IDS.map((t) => recommendedSkills(t))].flatMap((r) => r.items)
    for (const skill of all) assert.equal(detectTrack(skill.query), skill.track, skill.query)
  })
})

describe("greeting", () => {
  test("follows the hour in Jakarta (UTC+7)", () => {
    assert.equal(greetingFor(new Date("2026-12-26T00:00:00Z")), "Selamat pagi") // 07:00 WIB
    assert.equal(greetingFor(new Date("2026-12-26T05:00:00Z")), "Selamat siang") // 12:00
    assert.equal(greetingFor(new Date("2026-12-26T09:30:00Z")), "Selamat sore") // 16:30
    assert.equal(greetingFor(new Date("2026-12-26T13:00:00Z")), "Selamat malam") // 20:00
    assert.equal(greetingFor(new Date("2026-12-25T20:00:00Z")), "Selamat malam") // 03:00
  })

  test("first name: first word only, trimmed, short, no markup", () => {
    assert.equal(firstName("  Budi Santoso Putra "), "Budi")
    assert.equal(firstName(""), null)
    assert.equal(firstName(null), null)
    assert.equal(firstName("<b>x"), "bx")
    assert.equal(firstName("A".repeat(40))?.length, 20)
  })
})
