/**
 * Correct answers of quizzes that are not in lib/lessons.ts (AI skill packs),
 * so XP and the Feed treat them like FYP's own quizzes.
 *
 * A tiny external store: the skill-pack hook registers answers when packs
 * load, and useQuestProgress subscribes so XP recomputes once they arrive.
 * Pure module (no React, no browser APIs).
 */
import { getQuiz } from "@/lib/lessons"

const extra = new Map<string, number>()
const listeners = new Set<() => void>()
let version = 0

export function registerQuizAnswers(entries: Iterable<readonly [string, number]>) {
  let changed = false
  for (const [id, answer] of entries) {
    if (extra.get(id) === answer) continue
    extra.set(id, answer)
    changed = true
  }
  if (!changed) return
  version += 1
  listeners.forEach((listener) => listener())
}

/** The correct option of any known quiz, or null. */
export function quizAnswerOf(id: string): number | null {
  return getQuiz(id)?.answer ?? extra.get(id) ?? null
}

export function subscribeQuizRegistry(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const quizRegistryVersion = () => version
