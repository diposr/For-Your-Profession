import { describe, test } from "node:test"
import assert from "node:assert/strict"
import {
  COMPETENCY_MODELS,
  CONTENT_COMPETENCIES,
  JD_MAX_CHARS,
  extractFromJobDescription,
  normalizeCompetencyIds,
  requiredCompetencies,
} from "@/lib/competencies"
import { resolveRole, sanitizeJobTitle, defaultRoleForTrack, JOB_TITLE_MAX } from "@/lib/roles"
import {
  EMPTY_DRAFT,
  derivedJobGoal,
  draftFromGoal,
  goalFromDraft,
  jobGoalFromMetadata,
  readJobGoal,
  readStoredJobGoal,
  resolveDraft,
  sameJobGoal,
  writeStoredJobGoal,
} from "@/lib/job-goal"
import { ruleBasedAnalyzer, getJobAnalyzer } from "@/lib/ai/job-analyzer"

const memoryStorage = () => {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  }
}

describe("Data Analyst competency model", () => {
  test("has exactly the 13 competencies from the brief, grouped by type", () => {
    const model = COMPETENCY_MODELS["data-analyst"]
    const byGroup = (g: string) => model.filter((c) => c.group === g).map((c) => c.id)
    assert.deepEqual(byGroup("technical"), ["excel-sheets", "sql", "data-cleaning", "data-visualization", "bi-tools"])
    assert.deepEqual(byGroup("analytical"), [
      "analytical-thinking",
      "business-understanding",
      "problem-solving",
      "data-interpretation",
      "insight-generation",
    ])
    assert.deepEqual(byGroup("communication"), ["data-storytelling", "insight-presentation", "business-recommendations"])
  })

  test("every content tag points at a competency of its own track", () => {
    const prefix: Record<string, string> = { da: "data-analyst", ux: "ui-ux-designer", dm: "digital-marketing", pm: "product-manager" }
    for (const [contentId, ids] of Object.entries(CONTENT_COMPETENCIES)) {
      const track = prefix[contentId.split("-")[0]]
      assert.ok(track, `unknown prefix for ${contentId}`)
      const known = new Set(COMPETENCY_MODELS[track as keyof typeof COMPETENCY_MODELS].map((c) => c.id))
      for (const id of ids) assert.ok(known.has(id), `${contentId} → ${id} is not in ${track}`)
    }
  })

  test("normalizeCompetencyIds drops unknown and duplicate ids", () => {
    assert.deepEqual(normalizeCompetencyIds("data-analyst", ["sql", "sql", "figma", 3, "excel-sheets"]), ["excel-sheets", "sql"])
  })
})

describe("job description extraction (rule-based fallback)", () => {
  const jd = `Kualifikasi:
  - Menguasai SQL (BigQuery/PostgreSQL) dan Excel (pivot table, VLOOKUP)
  - Membuat dashboard di Looker Studio atau Power BI
  - Mampu menyampaikan insight ke stakeholder bisnis
  - Nilai plus: Python (pandas), statistik dasar`

  test("finds the competencies the text mentions, with the matched words", () => {
    const result = extractFromJobDescription("data-analyst", jd)
    const ids = result.competencies.map((c) => c.id)
    for (const id of ["sql", "excel-sheets", "data-visualization", "bi-tools"]) assert.ok(ids.includes(id), `missing ${id}`)
    const sql = result.competencies.find((c) => c.id === "sql")!
    assert.ok(sql.matched.includes("bigquery"))
    assert.equal(result.method, "rule-based")
  })

  test("skills outside the FYP map are reported, not hidden", () => {
    const result = extractFromJobDescription("data-analyst", jd)
    assert.ok(result.unmapped.includes("Python"))
    assert.ok(result.unmapped.includes("Statistik"))
  })

  test("word boundaries: 'sequel' or 'excellent' do not count as SQL or Excel", () => {
    const result = extractFromJobDescription("data-analyst", "We value excellent teamwork and the sequel to our story.")
    const ids = result.competencies.map((c) => c.id)
    assert.ok(!ids.includes("excel-sheets"))
    assert.ok(!ids.includes("sql"))
  })

  test("empty, non-string and very long input are handled", () => {
    assert.deepEqual(extractFromJobDescription("data-analyst", "").competencies, [])
    assert.deepEqual(extractFromJobDescription("data-analyst", undefined as unknown as string).competencies, [])
    const long = "a ".repeat(JD_MAX_CHARS) + " sql"
    assert.equal(extractFromJobDescription("data-analyst", long).analysedChars, JD_MAX_CHARS)
  })

  test("unknown track falls back to the Data Analyst model (the default track), no crash", () => {
    assert.deepEqual(extractFromJobDescription("astronaut", jd).competencies, extractFromJobDescription("data-analyst", jd).competencies)
  })

  test("the analyzer interface is the rule-based one and says so", async () => {
    const analyzer = getJobAnalyzer()
    assert.equal(analyzer, ruleBasedAnalyzer)
    assert.equal(analyzer.usesAI, false)
    const result = await analyzer.analyze("data-analyst", "SQL dan Excel")
    assert.deepEqual(result.competencies.map((c) => c.id).sort(), ["excel-sheets", "sql"])
  })
})

describe("required competencies for a target", () => {
  test("without a job description: core first, then supporting, all 13", () => {
    const list = requiredCompetencies("data-analyst")
    assert.equal(list.length, 13)
    const firstSupporting = list.findIndex((c) => c.priority === "supporting")
    assert.ok(list.slice(0, firstSupporting).every((c) => c.priority === "core"))
    assert.ok(list.slice(firstSupporting).every((c) => c.priority === "supporting"))
    assert.ok(list.every((c) => !c.fromJobDescription))
  })

  test("job description skills go first and are marked", () => {
    const list = requiredCompetencies("data-analyst", ["data-storytelling", "bi-tools"])
    assert.deepEqual(
      list.slice(0, 2).map((c) => c.id),
      ["bi-tools", "data-storytelling"]
    )
    assert.ok(list.slice(0, 2).every((c) => c.priority === "jd" && c.fromJobDescription))
  })
})

describe("job title → role", () => {
  test("Junior Data Analyst is an exact match with junior seniority", () => {
    const m = resolveRole("Junior Data Analyst")!
    assert.equal(m.role.id, "data-analyst")
    assert.equal(m.confidence, "exact")
    assert.equal(m.seniority, "junior")
  })

  test("aliases and Indonesian titles resolve", () => {
    assert.equal(resolveRole("Analis Data")!.role.id, "data-analyst")
    assert.equal(resolveRole("Magang BI Analyst")!.role.id, "data-analyst")
    assert.equal(resolveRole("Magang BI Analyst")!.seniority, "intern")
    assert.equal(resolveRole("Business Analyst")!.role.id, "business-analyst")
    assert.equal(resolveRole("Business Analyst")!.role.track, "data-analyst")
    assert.equal(resolveRole("Senior Product Manager")!.role.id, "product-manager")
  })

  test("longest alias wins: business intelligence analyst is a data role", () => {
    assert.equal(resolveRole("Business Intelligence Analyst")!.role.id, "data-analyst")
  })

  test("unknown titles return null so the user can pick the closest track", () => {
    assert.equal(resolveRole("Astronaut"), null)
    assert.equal(resolveRole(""), null)
    assert.equal(resolveRole(42), null)
  })

  test("sanitizeJobTitle strips markup and control characters and caps length", () => {
    assert.equal(sanitizeJobTitle("  <b>Data</b>\u0000   Analyst "), "bData/b Analyst")
    assert.equal(sanitizeJobTitle("x".repeat(200)).length, JOB_TITLE_MAX)
  })

  test("default role for a track never picks the Business Analyst stand-in", () => {
    assert.equal(defaultRoleForTrack("data-analyst").id, "data-analyst")
    assert.equal(defaultRoleForTrack("unknown").id, "data-analyst")
  })
})

describe("job goal", () => {
  test("readJobGoal validates every field and drops what is malformed", () => {
    const goal = readJobGoal({
      title: " Junior Data Analyst ",
      roleId: "data-analyst",
      track: "ui-ux-designer",
      jdSkills: ["sql", "figma", "sql"],
      location: "mars",
      workModes: ["remote", "teleport"],
      employmentTypes: ["internship"],
      extra: "ignored",
    })
    assert.deepEqual(goal, {
      title: "Junior Data Analyst",
      roleId: "data-analyst",
      track: "data-analyst",
      jdSkills: ["sql"],
      location: "any",
      workModes: ["remote"],
      employmentTypes: ["internship"],
    })
    assert.equal(readJobGoal({ title: "x", roleId: "astronaut" }), null)
    assert.equal(readJobGoal({ title: "", roleId: "data-analyst" }), null)
    assert.equal(readJobGoal(null), null)
  })

  test("goal from account metadata", () => {
    const goal = jobGoalFromMetadata({ fyp_level: "nol", fyp_job: { title: "UI/UX Designer", roleId: "ui-ux-designer" } })
    assert.equal(goal?.track, "ui-ux-designer")
    assert.equal(jobGoalFromMetadata({}), null)
  })

  test("derived goal for older accounts uses the track's default role", () => {
    const g = derivedJobGoal("digital-marketing")
    assert.equal(g.roleId, "digital-marketing")
    assert.deepEqual(g.jdSkills, [])
  })

  test("draft resolution: known title, unknown title without and with a manual track", () => {
    assert.equal(resolveDraft({ ...EMPTY_DRAFT, title: "Data Analyst" }).track, "data-analyst")
    const unknown = resolveDraft({ ...EMPTY_DRAFT, title: "Growth Hacker" })
    assert.equal(unknown.needsTrackChoice, true)
    assert.equal(unknown.role, null)
    const picked = resolveDraft({ ...EMPTY_DRAFT, title: "Growth Hacker", manualTrack: "digital-marketing" })
    assert.equal(picked.track, "digital-marketing")
    assert.equal(picked.matched, false)
    assert.equal(resolveDraft(EMPTY_DRAFT).needsTrackChoice, false)
  })

  test("goalFromDraft keeps the title as typed and the previous JD skills only for the same track", () => {
    const previous = readJobGoal({ title: "Junior Data Analyst", roleId: "data-analyst", jdSkills: ["sql"] })!
    const same = goalFromDraft({ ...EMPTY_DRAFT, title: "Data Analyst Intern" }, null, previous)!
    assert.equal(same.title, "Data Analyst Intern")
    assert.deepEqual(same.jdSkills, ["sql"])
    const other = goalFromDraft({ ...EMPTY_DRAFT, title: "Product Manager" }, null, previous)!
    assert.deepEqual(other.jdSkills, [])
    const fresh = goalFromDraft({ ...EMPTY_DRAFT, title: "Data Analyst" }, ["bi-tools"], previous)!
    assert.deepEqual(fresh.jdSkills, ["bi-tools"])
    assert.equal(goalFromDraft({ ...EMPTY_DRAFT, title: "Growth Hacker" }, null), null)
  })

  test("a manually mapped title round-trips through the edit form", () => {
    const goal = goalFromDraft({ ...EMPTY_DRAFT, title: "Growth Hacker", manualTrack: "digital-marketing" }, [])!
    const draft = draftFromGoal(goal)
    assert.equal(draft.manualTrack, "digital-marketing")
    assert.equal(draft.jd, "")
    assert.ok(sameJobGoal(goalFromDraft(draft, null, goal), goal))
  })

  test("local persistence: write, read back, ignore corrupt data", () => {
    const storage = memoryStorage()
    const goal = derivedJobGoal("data-analyst")
    assert.equal(writeStoredJobGoal(storage, "local", goal).ok, true)
    assert.ok(sameJobGoal(readStoredJobGoal(storage, "local"), goal))
    storage.setItem("fyp-job-goal:local", "{not json")
    assert.equal(readStoredJobGoal(storage, "local"), null)
    assert.equal(readStoredJobGoal(storage, "other"), null)
  })

  test("the pasted job description itself is never part of the saved goal", () => {
    const goal = goalFromDraft({ ...EMPTY_DRAFT, title: "Data Analyst", jd: "PT Rahasia, gaji 10 juta, kontak hr@contoh.id" }, ["sql"])!
    assert.ok(!JSON.stringify(goal).includes("Rahasia"))
    assert.ok(!("jd" in goal))
  })
})
