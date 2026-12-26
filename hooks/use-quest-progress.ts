"use client"

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import { UserProgress, DEFAULT_PROGRESS, getCareerContent, computeXP } from "@/lib/content"
import { createClient } from "@/lib/supabase/client"
import { QUIZ_XP } from "@/lib/lessons"
import { quizAnswerOf, quizRegistryVersion, subscribeQuizRegistry } from "@/lib/quiz-registry"

const STORAGE_KEY = "fyp-quest-progress"
/** Feed quiz answers (feed item id → chosen option), per account. */
const QUIZ_KEY_PREFIX = "fyp-quiz-answers:"

/**
 * Quest completion state.
 *
 * - Signed in (userId set): completions live in Supabase `task_completions`.
 *   Changes are applied optimistically and rolled back if the write fails.
 *   localStorage is not touched, so accounts on one device never mix.
 * - Local mode (userId null: no Supabase env vars, or ?demo=1): localStorage.
 *
 * XP and stats are always derived from completedTasks (see computeXP), plus
 * QUIZ_XP per Feed quiz answered correctly. Quiz answers are kept in
 * localStorage (per account) for now: the task_completions table only accepts
 * quest task ids, so they don't sync across devices yet.
 */
function useQuestProgressState(userId: string | null) {
  const cloud = userId !== null
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS)
  const [isHydrated, setIsHydrated] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  // Serialises writes per task so a quick complete → undo lands in order.
  const pending = useRef(new Map<string, Promise<void>>())
  const quizKey = QUIZ_KEY_PREFIX + (userId ?? "local")
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({})
  const [quizHydrated, setQuizHydrated] = useState(false)

  // ---- Feed quiz answers (local) ------------------------------------------
  useEffect(() => {
    setQuizHydrated(false)
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(quizKey) ?? "{}")
      const valid =
        parsed && typeof parsed === "object" && Object.values(parsed).every((v) => Number.isInteger(v))
      setQuizAnswers(valid ? (parsed as Record<string, number>) : {})
    } catch {
      setQuizAnswers({})
    }
    setQuizHydrated(true)
  }, [quizKey])

  useEffect(() => {
    if (!quizHydrated) return
    try {
      localStorage.setItem(quizKey, JSON.stringify(quizAnswers))
    } catch (error) {
      console.error("Failed to save quiz answers:", error)
    }
  }, [quizKey, quizAnswers, quizHydrated])

  /** Locks in the first answer only, so retrying can't farm XP. */
  const answerQuiz = useCallback((quizId: string, choice: number) => {
    setQuizAnswers((prev) => (quizId in prev ? prev : { ...prev, [quizId]: choice }))
  }, [])

  // AI skill-pack quizzes register their answers when the packs load.
  const registryVersion = useSyncExternalStore(subscribeQuizRegistry, quizRegistryVersion, quizRegistryVersion)
  const quizXP = useMemo(
    () => Object.entries(quizAnswers).filter(([id, choice]) => quizAnswerOf(id) === choice).length * QUIZ_XP,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- registryVersion: answers registered later
    [quizAnswers, registryVersion]
  )

  // ---- Load ------------------------------------------------------------
  useEffect(() => {
    let cancelled = false

    if (cloud) {
      createClient()
        .from("task_completions")
        .select("task_id")
        .eq("user_id", userId)
        .then(({ data, error }) => {
          if (cancelled) return
          if (error) {
            console.error("[FYP] Failed to load quest progress:", error.message)
            setSyncError("Gagal memuat progres. Coba muat ulang halaman.")
          } else {
            setProgress({
              ...DEFAULT_PROGRESS,
              completedTasks: (data ?? []).map((row: { task_id: string }) => row.task_id),
            })
          }
          setIsHydrated(true)
        })
      return () => {
        cancelled = true
      }
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed: unknown = JSON.parse(stored)
        const tasks = (parsed as Partial<UserProgress> | null)?.completedTasks
        if (Array.isArray(tasks) && tasks.every((t) => typeof t === "string")) {
          setProgress({ ...DEFAULT_PROGRESS, ...(parsed as Partial<UserProgress>), completedTasks: tasks })
        } else {
          console.warn("[FYP] Stored quest progress failed validation, using defaults")
        }
      }
    } catch (error) {
      console.error("Failed to load quest progress:", error)
    }
    setIsHydrated(true)
  }, [cloud, userId])

  // ---- Local persistence -------------------------------------------------
  useEffect(() => {
    if (cloud || !isHydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch (error) {
      console.error("Failed to save quest progress:", error)
    }
  }, [cloud, progress, isHydrated])

  // ---- Mutations ---------------------------------------------------------
  const setTaskDone = useCallback((taskId: string, done: boolean) => {
    setProgress((prev) => {
      const has = prev.completedTasks.includes(taskId)
      if (has === done) return prev
      return {
        ...prev,
        completedTasks: done
          ? [...prev.completedTasks, taskId]
          : prev.completedTasks.filter((id) => id !== taskId),
        lastActiveDate: done ? new Date().toISOString().split("T")[0] : prev.lastActiveDate,
      }
    })
  }, [])

  const syncTask = useCallback(
    (taskId: string, done: boolean) => {
      if (!cloud) return
      const previous = pending.current.get(taskId) ?? Promise.resolve()
      const next = previous.then(async () => {
        const table = createClient().from("task_completions")
        const { error } = done
          ? await table.upsert(
              { user_id: userId, task_id: taskId },
              { onConflict: "user_id,task_id", ignoreDuplicates: true }
            )
          : await table.delete().eq("user_id", userId).eq("task_id", taskId)
        if (error) {
          console.error("[FYP] Failed to save task:", error.message)
          setTaskDone(taskId, !done) // roll back the optimistic change
          setSyncError("Gagal menyimpan progres. Cek koneksi lalu coba lagi.")
        }
      })
      pending.current.set(taskId, next)
      next.finally(() => {
        if (pending.current.get(taskId) === next) pending.current.delete(taskId)
      })
    },
    [cloud, userId, setTaskDone]
  )

  // Signature kept for existing callers; xpReward/careerTrack are no longer
  // needed because XP is derived from completedTasks.
  const completeTask = useCallback(
    (taskId: string, _xpReward?: number, _careerTrack?: string) => {
      if (progress.completedTasks.includes(taskId)) return
      setSyncError(null)
      setTaskDone(taskId, true)
      syncTask(taskId, true)
    },
    [progress.completedTasks, setTaskDone, syncTask]
  )

  const uncompleteTask = useCallback(
    (taskId: string, _xpReward?: number) => {
      if (!progress.completedTasks.includes(taskId)) return
      setSyncError(null)
      setTaskDone(taskId, false)
      syncTask(taskId, false)
    },
    [progress.completedTasks, setTaskDone, syncTask]
  )

  const isTaskCompleted = useCallback(
    (taskId: string) => progress.completedTasks.includes(taskId),
    [progress.completedTasks]
  )

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS)
    if (!cloud) localStorage.removeItem(STORAGE_KEY)
  }, [cloud])

  const getStats = useCallback(
    (careerTrack: string) => {
      const content = getCareerContent(careerTrack)
      const allTaskIds = content.weeklyQuest.days.flatMap((day) => day.tasks.map((t) => t.id))
      const completedCount = allTaskIds.filter((id) => progress.completedTasks.includes(id)).length
      const completedDays = content.weeklyQuest.days.filter((day) =>
        day.tasks.every((t) => progress.completedTasks.includes(t.id))
      ).length
      return {
        completedCount,
        totalTasks: allTaskIds.length,
        completedDays,
        totalDays: content.weeklyQuest.days.length,
      }
    },
    [progress.completedTasks]
  )

  const totalXP = useMemo(() => computeXP(progress.completedTasks) + quizXP, [progress.completedTasks, quizXP])

  return {
    progress,
    totalXP,
    isHydrated,
    isCloud: cloud,
    syncError,
    clearSyncError: () => setSyncError(null),
    completeTask,
    uncompleteTask,
    isTaskCompleted,
    resetProgress,
    getStats,
    quizAnswers,
    answerQuiz,
  }
}

type QuestProgress = ReturnType<typeof useQuestProgressState>

const QuestProgressContext = createContext<QuestProgress | null>(null)

/**
 * One shared progress store for Feed, Quest and Profile, so switching tabs
 * doesn't refetch. Key it by userId so a different account starts fresh.
 */
export function QuestProgressProvider({
  userId,
  children,
}: {
  userId: string | null
  children: ReactNode
}) {
  const value = useQuestProgressState(userId)
  return createElement(QuestProgressContext.Provider, { value }, children)
}

export function useQuestProgress(): QuestProgress {
  const ctx = useContext(QuestProgressContext)
  if (!ctx) throw new Error("useQuestProgress must be used inside <QuestProgressProvider>")
  return ctx
}
