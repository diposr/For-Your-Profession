"use client"

import { createContext, useContext, useMemo, type ReactNode } from "react"
import { useActivity } from "@/hooks/use-activity"
import { useQuestProgress } from "@/hooks/use-quest-progress"
import { requiredCompetencies, type RequiredCompetency } from "@/lib/competencies"
import type { JobGoal } from "@/lib/job-goal"
import { JOB_LISTINGS } from "@/lib/job-listings"
import { rankJobs, todayISO, type RankedJob } from "@/lib/jobs"
import type { LearnerGoal } from "@/lib/learner"
import { roleById, type Role } from "@/lib/roles"
import { progressSummary, skillProgress, studiedSkillSet, type CompetencyProgress, type ProgressSummary } from "@/lib/skill-progress"

interface TargetValue {
  goal: JobGoal
  /** True when the goal was derived from the track (older account, not set by the learner). */
  derived: boolean
  role: Role | null
  learnerGoal: LearnerGoal | null
  required: RequiredCompetency[]
  progress: CompetencyProgress[]
  summary: ProgressSummary
  /** Competencies with FYP learning evidence (for the job skill match). */
  studied: Set<string>
  /** Relevant, not-closed listings, best first. */
  jobs: RankedJob[]
  today: string
}

const TargetContext = createContext<TargetValue | null>(null)

/** Everything derived from the target job, shared by Feed, Saved, Progress and job screens. */
export function TargetProvider({
  goal,
  derived,
  learnerGoal,
  children,
}: {
  goal: JobGoal
  derived: boolean
  learnerGoal: LearnerGoal | null
  children: ReactNode
}) {
  const { activity } = useActivity()
  const { quizAnswers } = useQuestProgress()
  const today = todayISO()

  const value = useMemo<TargetValue>(() => {
    const required = requiredCompetencies(goal.track, goal.jdSkills)
    const progress = skillProgress(goal.track, goal.jdSkills, activity, quizAnswers)
    return {
      goal,
      derived,
      role: roleById(goal.roleId),
      learnerGoal,
      required,
      progress,
      summary: progressSummary(goal.track, progress, activity, quizAnswers),
      studied: studiedSkillSet(progress),
      jobs: rankJobs(JOB_LISTINGS, { goal, learnerGoal, requiredSkills: required.map((c) => c.id) }, today),
      today,
    }
  }, [goal, derived, learnerGoal, activity, quizAnswers, today])

  return <TargetContext.Provider value={value}>{children}</TargetContext.Provider>
}

export function useTarget(): TargetValue {
  const ctx = useContext(TargetContext)
  if (!ctx) throw new Error("useTarget must be used inside <TargetProvider>")
  return ctx
}
