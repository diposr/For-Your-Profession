import { describe, test } from "node:test"
import assert from "node:assert/strict"
import {
  canApply,
  daysBetween,
  formatSalary,
  jobStatus,
  parseListings,
  rankJobs,
  scoreJob,
  skillMatch,
  skillMatchText,
  type JobListing,
  type RankContext,
} from "@/lib/jobs"
import { JOB_LISTINGS, RAW_JOB_LISTINGS, getJobListing } from "@/lib/job-listings"
import { derivedJobGoal, readJobGoal } from "@/lib/job-goal"
import { requiredCompetencies } from "@/lib/competencies"

const TODAY = "2026-12-26"

const realListing = (over: Partial<Record<string, unknown>> = {}) => ({
  id: "real-da-1",
  title: "Junior Data Analyst",
  company: { name: "PT Nyata", logoUrl: null },
  location: { label: "Jakarta", region: "jabodetabek", workMode: "hybrid" },
  employmentType: "full-time",
  salary: null,
  experience: null,
  education: null,
  skills: ["sql"],
  skillsText: ["SQL"],
  roleIds: ["data-analyst"],
  publishedAt: "2026-12-20",
  deadline: null,
  lastCheckedAt: null,
  source: { kind: "employer", name: "Situs karier PT Nyata", url: "https://example.com/karier" },
  applyUrl: "https://example.com/karier/da-1",
  status: "open",
  sponsored: false,
  ...over,
})

const ctxFor = (goal = derivedJobGoal("data-analyst")): RankContext => ({
  goal,
  learnerGoal: "mulai-karier",
  requiredSkills: requiredCompetencies(goal.track, goal.jdSkills).map((c) => c.id),
})

describe("listing validation", () => {
  test("all bundled listings are valid samples without links, salaries or logos", () => {
    const { listings, rejected } = parseListings(RAW_JOB_LISTINGS)
    assert.deepEqual(rejected, [])
    assert.equal(listings.length, JOB_LISTINGS.length)
    for (const job of JOB_LISTINGS) {
      assert.equal(job.source.kind, "sample", job.id)
      assert.equal(job.applyUrl, null, job.id)
      assert.equal(job.source.url, null, job.id)
      assert.equal(job.company.logoUrl, null, job.id)
      assert.equal(job.salary, null, job.id)
      assert.match(job.company.name, /^Contoh: /, job.id)
    }
  })

  test("a sample listing with an apply link, source link or logo is rejected", () => {
    const sample = { ...realListing(), source: { kind: "sample", name: "Contoh FYP", url: null }, applyUrl: null }
    assert.equal(parseListings([sample]).rejected.length, 0)
    assert.equal(parseListings([{ ...sample, applyUrl: "https://example.com/apply" }]).rejected.length, 1)
    assert.equal(parseListings([{ ...sample, source: { kind: "sample", name: "x", url: "https://example.com" } }]).rejected.length, 1)
    assert.equal(parseListings([{ ...sample, company: { name: "x", logoUrl: "https://example.com/logo.png" } }]).rejected.length, 1)
  })

  test("real listings need https apply and source links; bad data is rejected, not shown", () => {
    assert.equal(parseListings([realListing()]).listings.length, 1)
    assert.equal(parseListings([realListing({ applyUrl: null })]).rejected.length, 1)
    assert.equal(parseListings([realListing({ applyUrl: "http://example.com/apply" })]).rejected.length, 1)
    assert.equal(parseListings([realListing({ applyUrl: "javascript:alert(1)" })]).rejected.length, 1)
    assert.equal(parseListings([realListing({ deadline: "2026-12-01" })]).rejected.length, 1)
    assert.equal(parseListings([realListing(), realListing()]).rejected.length, 1, "duplicate id")
  })
})

describe("status and apply", () => {
  const job = (over: Partial<Record<string, unknown>>) => parseListings([realListing(over)]).listings[0] as JobListing

  test("expired, closing soon, stale, active", () => {
    assert.equal(jobStatus(job({ deadline: "2026-12-25" }), TODAY), "expired")
    assert.equal(jobStatus(job({ status: "closed" }), TODAY), "expired")
    assert.equal(jobStatus(job({ deadline: "2027-01-01" }), TODAY), "closing-soon")
    assert.equal(jobStatus(job({ publishedAt: "2026-11-01" }), TODAY), "stale")
    assert.equal(jobStatus(job({ publishedAt: "2026-11-01", lastCheckedAt: "2026-12-20" }), TODAY), "active")
    assert.equal(jobStatus(job({}), TODAY), "active")
  })

  test("apply only for real, open listings with an official link", () => {
    assert.equal(canApply(job({}), TODAY), true)
    assert.equal(canApply(job({ status: "closed" }), TODAY), false)
    for (const sample of JOB_LISTINGS) assert.equal(canApply(sample, TODAY), false, sample.id)
  })

  test("bundled samples include an expired and a stale listing for the status UI", () => {
    assert.equal(jobStatus(getJobListing("sample-da-retail-closed")!, TODAY), "expired")
    assert.equal(jobStatus(getJobListing("sample-ba-edtech")!, TODAY), "stale")
  })

  test("daysBetween counts calendar days across months and years", () => {
    assert.equal(daysBetween("2026-12-26", "2027-01-02"), 7)
    assert.equal(daysBetween("2026-12-26", "2026-12-26"), 0)
  })
})

describe("relevance ranking", () => {
  test("only listings for the target's role or track, expired ones removed", () => {
    const ranked = rankJobs(JOB_LISTINGS, ctxFor(), TODAY)
    assert.ok(ranked.length > 0)
    for (const r of ranked) {
      assert.ok(r.job.roleIds.some((id) => id === "data-analyst" || id === "business-analyst"), r.job.id)
      assert.notEqual(r.status, "expired")
      assert.ok(r.reasons.length > 0)
    }
    assert.ok(!ranked.some((r) => r.job.id === "sample-da-retail-closed"))
  })

  test("sponsored is not a ranking input", () => {
    const base = parseListings([realListing({ id: "real-a" })]).listings[0]
    const sponsored = { ...base, sponsored: true }
    assert.deepEqual(scoreJob(base, ctxFor(), TODAY), scoreJob(sponsored, ctxFor(), TODAY))
    const ranked = rankJobs([{ ...base, id: "real-b", sponsored: true }, base], ctxFor(), TODAY)
    // Equal scores and dates: the id decides, the sponsored flag does not.
    assert.deepEqual(
      ranked.map((r) => r.job.id),
      ["real-a", "real-b"]
    )
  })

  test("preferences change the order transparently", () => {
    const remote = parseListings([realListing({ id: "real-remote", location: { label: "Remote", region: "other", workMode: "remote" } })]).listings[0]
    const onsite = parseListings([realListing({ id: "real-onsite", location: { label: "Surabaya", region: "surabaya", workMode: "onsite" } })]).listings[0]
    const goal = readJobGoal({ ...derivedJobGoal("data-analyst"), workModes: ["remote"] })!
    const ranked = rankJobs([onsite, remote], ctxFor(goal), TODAY)
    assert.equal(ranked[0].job.id, "real-remote")
    assert.ok(ranked[0].reasons.some((r) => r.includes("Remote")))
  })

  test("a different track gets no Data Analyst listings", () => {
    const ranked = rankJobs(JOB_LISTINGS, ctxFor(derivedJobGoal("product-manager")), TODAY)
    assert.ok(ranked.every((r) => r.job.roleIds.includes("product-manager")))
  })
})

describe("skill match", () => {
  test("counts studied skills only and never talks about hiring chances", () => {
    const job = getJobListing("sample-da-ecommerce")!
    const match = skillMatch(job, new Set(["sql", "excel-sheets"]))
    assert.deepEqual(match.studied, ["sql", "excel-sheets"])
    assert.equal(match.total, job.skills.length)
    const text = skillMatchText(match)
    assert.equal(text, `2 dari ${job.skills.length} skill di lowongan ini sudah kamu pelajari di FYP`)
    assert.doesNotMatch(text, /peluang|diterima|%/i)
  })

  test("no salary is shown as not listed", () => {
    assert.equal(formatSalary(null), "Tidak dicantumkan")
  })
})
