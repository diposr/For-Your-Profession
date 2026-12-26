/**
 * Skill map for the target job: for every required competency, what the
 * learner has done in FYP, kept as separate facts:
 *
 *   required      – the target job asks for it (role model + pasted JD)
 *   studied       – finished an FYP lesson that teaches it
 *   quizPassed    – answered that lesson's quiz correctly
 *   practiced     – finished a work challenge that uses it
 *   demonstrated  – shown in real work and checked by someone else
 *
 * `demonstrated` is never set by anything inside FYP today: finishing lessons
 * is not proof of job readiness, and the app says so wherever this is shown.
 *
 * Pure module: no React, no browser APIs, so it can be unit tested.
 */
import type { LearningActivity } from "@/lib/activity"
import { contentByCompetency } from "@/lib/catalog"
import { challengesForTrack } from "@/lib/challenge"
import { competenciesOfContent, requiredCompetencies, type RequiredCompetency } from "@/lib/competencies"
import { getCareerContent } from "@/lib/content"
import { getLesson, getQuiz } from "@/lib/lessons"

export interface CompetencyProgress {
  competency: RequiredCompetency
  studied: boolean
  quizPassed: boolean
  practiced: boolean
  demonstrated: false
  /** FYP lessons that teach it (0 = no FYP lesson yet, only videos or nothing). */
  lessons: number
  /** Creator videos tagged with it. */
  videos: number
}

export const READINESS_DISCLAIMER =
  "Menyelesaikan materi dan kuis bukan bukti siap kerja. Bukti yang dinilai perusahaan datang dari hasil kerja nyata, tes, dan interview."

export function skillProgress(
  track: string,
  jdSkills: readonly string[],
  activity: LearningActivity,
  quizAnswers: Readonly<Record<string, number>>
): CompetencyProgress[] {
  const content = contentByCompetency(track)
  const done = new Set(activity.completedLessons)
  const challengeSkills = new Set(
    challengesForTrack(track)
      .filter((c) => activity.challenges[c.id])
      .flatMap((c) => c.competencies)
  )
  const lessonIds = getCareerContent(track).feed.map((f) => f.id).filter((id) => getLesson(id))

  return requiredCompetencies(track, jdSkills).map((competency) => {
    const teaching = lessonIds.filter((id) => competenciesOfContent(id).includes(competency.id))
    const entries = content.get(competency.id) ?? []
    return {
      competency,
      studied: teaching.some((id) => done.has(id)),
      quizPassed: teaching.some((id) => {
        const quiz = getQuiz(id)
        return quiz !== null && quizAnswers[id] === quiz.answer
      }),
      practiced: challengeSkills.has(competency.id),
      demonstrated: false,
      lessons: teaching.length,
      videos: entries.filter((e) => e.kind === "video").length,
    }
  })
}

/** Competencies with any FYP learning evidence (lesson, quiz or challenge). Used for the job skill match. */
export function studiedSkillSet(progress: readonly CompetencyProgress[]): Set<string> {
  return new Set(progress.filter((p) => p.studied || p.quizPassed || p.practiced).map((p) => p.competency.id))
}

export interface ProgressSummary {
  lessonsDone: number
  lessonsTotal: number
  quizzesCorrect: number
  quizzesAnswered: number
  quizzesTotal: number
  challengesDone: number
  challengesTotal: number
  skillsWithEvidence: number
  skillsTotal: number
}

export function progressSummary(
  track: string,
  progress: readonly CompetencyProgress[],
  activity: LearningActivity,
  quizAnswers: Readonly<Record<string, number>>
): ProgressSummary {
  const lessonIds = getCareerContent(track).feed.map((f) => f.id).filter((id) => getLesson(id))
  const quizIds = lessonIds.filter((id) => getQuiz(id))
  const challenges = challengesForTrack(track)
  return {
    lessonsDone: lessonIds.filter((id) => activity.completedLessons.includes(id)).length,
    lessonsTotal: lessonIds.length,
    quizzesCorrect: quizIds.filter((id) => quizAnswers[id] === getQuiz(id)!.answer).length,
    quizzesAnswered: quizIds.filter((id) => id in quizAnswers).length,
    quizzesTotal: quizIds.length,
    challengesDone: challenges.filter((c) => activity.challenges[c.id]).length,
    challengesTotal: challenges.length,
    skillsWithEvidence: studiedSkillSet(progress).size,
    skillsTotal: progress.length,
  }
}
