/**
 * Job description analysis behind a provider interface.
 *
 * STATUS: no AI provider is configured or called anywhere in FYP. The only
 * implementation is the deterministic rule-based analyzer (keyword matching
 * on the competency model in lib/competencies.ts), and it runs on the device.
 *
 * Adding a provider later (e.g. a server-side route that calls an LLM) means
 * implementing JobAnalyzer, keeping the rule-based analyzer as the fallback
 * when the provider is unset, times out or fails, and never sending a job
 * description off the device without telling the learner first.
 */
import { extractFromJobDescription, type JobDescriptionAnalysis } from "@/lib/competencies"

export interface JobAnalyzer {
  readonly id: string
  /** True only for implementations that call an external model. */
  readonly usesAI: boolean
  analyze(track: string, jobDescription: string): Promise<JobDescriptionAnalysis>
}

export const ruleBasedAnalyzer: JobAnalyzer = {
  id: "rule-based",
  usesAI: false,
  analyze: async (track, jobDescription) => extractFromJobDescription(track, jobDescription),
}

/** The analyzer in use. Always the rule-based one until a provider is added. */
export function getJobAnalyzer(): JobAnalyzer {
  return ruleBasedAnalyzer
}
