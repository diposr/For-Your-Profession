/** Onboarding step logic, kept pure for unit tests. */
import type { PartialLearnerPrefs } from "@/lib/learner"

export type OnboardingStep = "career" | "level" | "goal"

/**
 * The questions to ask, in order: only what is still unknown. A new learner
 * gets all three; an account from before level/goal existed gets just the
 * missing one(s).
 */
export function onboardingSteps(career: string | null | undefined, known: PartialLearnerPrefs): OnboardingStep[] {
  const steps: OnboardingStep[] = []
  if (!career) steps.push("career")
  if (!known.level) steps.push("level")
  if (!known.goal) steps.push("goal")
  return steps
}

export function stepAnswered(
  step: OnboardingStep,
  answers: { career: string | null; level: string | null; goal: string | null }
): boolean {
  return Boolean(answers[step])
}
