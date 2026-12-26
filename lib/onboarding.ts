/** Onboarding step logic, kept pure for unit tests. */
import type { PartialLearnerPrefs } from "@/lib/learner"

/**
 * job   – the target job (free text + optional job description + preferences)
 * level – how far along they are
 * goal  – what they want next
 * map   – the skill map for the target, shown before the Feed (no question)
 */
export type OnboardingStep = "job" | "level" | "goal" | "map"

/**
 * The screens to show, in order: only what is still unknown. A new learner
 * gets job → level → goal → map. An account from before target jobs existed
 * gets the job step (and its map) plus any missing level/goal question.
 */
export function onboardingSteps({ hasJobGoal, known }: { hasJobGoal: boolean; known: PartialLearnerPrefs }): OnboardingStep[] {
  const steps: OnboardingStep[] = []
  if (!hasJobGoal) steps.push("job")
  if (!known.level) steps.push("level")
  if (!known.goal) steps.push("goal")
  if (!hasJobGoal) steps.push("map")
  return steps
}

export function stepAnswered(
  step: OnboardingStep,
  answers: { job: boolean; level: string | null; goal: string | null }
): boolean {
  if (step === "map") return true
  if (step === "job") return answers.job
  return Boolean(answers[step])
}
