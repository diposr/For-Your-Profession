"use client"

import { useEffect, useState } from "react"
import { CheckCircle2, Lock, Trophy, Code, Play, BookOpen, Wrench, Share2, ChevronDown, Zap } from "lucide-react"
import { getCareerContent, getCapstone, getLevel, isCapstoneTask, QuestTask } from "@/lib/content"
import { getMySubmission, type Submission } from "@/app/actions/submissions"
import CapstoneSheet from "@/components/capstone-sheet"
import { useQuestProgress } from "@/hooks/use-quest-progress"
import { useBackLayer } from "@/hooks/use-back-layer"
import { levelLabel, type LearnerLevel } from "@/lib/learner"
import { QUEST_GUIDANCE, recommendQuestTask } from "@/lib/quest-level"

interface QuestScreenProps {
  careerTrack: string
  isFullscreen?: boolean
  /** Jump to a task's card in the Feed. */
  onOpenInFeed?: (feedKey: string) => void
  /** From onboarding: adds level guidance and a suggested first task. */
  learnerLevel?: LearnerLevel | null
}

const taskTypeIcons: Record<string, React.FC<any>> = {
  watch: Play,
  read: BookOpen,
  quiz: CheckCircle2,
  build: Wrench,
  share: Share2,
}

const taskTypeLabels: Record<string, string> = {
  watch: "Tonton",
  read: "Baca",
  quiz: "Kuis",
  build: "Praktik",
  share: "Bagikan",
}

export default function QuestScreen({ careerTrack, onOpenInFeed, learnerLevel }: QuestScreenProps) {
  const content = getCareerContent(careerTrack)
  const { totalXP, isHydrated, isCloud, syncError, clearSyncError, completeTask, uncompleteTask, isTaskCompleted, getStats } = useQuestProgress()
  const { level } = getLevel(totalXP)
  const [expandedDay, setExpandedDay] = useState<number | null>(1)

  // Capstone: the Day 7 build task whose output becomes a portfolio entry.
  const capstone = getCapstone(careerTrack)
  const [submission, setSubmission] = useState<Submission | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)
  // Back closes the Capstone sheet first (NN/g: bottom sheets should close on Back).
  useBackLayer(sheetOpen, () => setSheetOpen(false))

  useEffect(() => {
    if (!isCloud || !capstone) return
    let cancelled = false
    getMySubmission(capstone.taskId)
      .then((s) => {
        if (!cancelled) setSubmission(s)
      })
      .catch((e) => console.error("[FYP] Failed to load capstone submission:", e))
    return () => {
      cancelled = true
    }
  }, [isCloud, capstone?.taskId])

  const handleCapstoneSaved = (saved: Submission) => {
    setSubmission(saved)
    setSheetOpen(false)
    setSavedNotice(true)
    completeTask(saved.taskId) // keep local progress in sync (server already recorded it)
  }

  const stats = getStats(careerTrack)
  // Same Quest for every level; the level only adds guidance and a suggestion.
  const guidance = learnerLevel ? QUEST_GUIDANCE[learnerLevel] : null
  const recommendation = isHydrated ? recommendQuestTask(content.weeklyQuest.days, learnerLevel, isTaskCompleted) : null
  const xpEarned = content.weeklyQuest.days
    .flatMap((day) => day.tasks)
    .filter((t) => isTaskCompleted(t.id))
    .reduce((sum, t) => sum + t.xpReward, 0)
  const xpTotal = content.weeklyQuest.days
    .flatMap((day) => day.tasks)
    .reduce((sum, t) => sum + t.xpReward, 0)
  const levelProgress = Math.min(100, Math.round((xpEarned / xpTotal) * 100))

  const handleTaskToggle = (task: QuestTask) => {
    if (isTaskCompleted(task.id)) {
      uncompleteTask(task.id, task.xpReward)
    } else {
      completeTask(task.id, task.xpReward, careerTrack)
    }
  }

  return (
    <div
      className="h-full flex flex-col p-5 overflow-y-auto *:shrink-0"
      style={{ background: '#0A0A0A' }}
    >
      {syncError && (
        <button
          role="alert"
          onClick={clearSyncError}
          className="mb-3 px-3 py-2 rounded-lg text-left"
          style={{
            fontFamily: "'Cabinet Grotesk', sans-serif",
            fontSize: '12px',
            color: '#FF6B6B',
            background: '#FF6B6B15',
            border: '1px solid #FF6B6B40',
          }}
        >
          {syncError} <span style={{ color: '#888888' }}>(tutup)</span>
        </button>
      )}

      {savedNotice && (
        <button
          role="status"
          onClick={() => setSavedNotice(false)}
          className="mb-3 px-3 py-2 rounded-lg text-left"
          style={{
            fontFamily: "'Cabinet Grotesk', sans-serif",
            fontSize: '12px',
            color: '#FFD60A',
            background: '#FFD60A15',
            border: '1px solid #FFD60A40',
          }}
        >
          Karya tersimpan dan masuk ke Skill Portfolio kamu (masih privat). <span style={{ color: '#888888' }}>(tutup)</span>
        </button>
      )}

      {/* Header Section */}
      <div className="mb-6 pt-4">
        <div className="flex items-center justify-between mb-1">
          <h1
            className="text-white"
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              fontWeight: 800,
              fontSize: '32px',
              letterSpacing: '-0.03em'
            }}
          >
            Quest
          </h1>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4" color="#FF4D1C" fill="#FF4D1C" />
            <span
              style={{
                fontFamily: "'Cabinet Grotesk', sans-serif",
                fontWeight: 700,
                fontSize: '14px',
                color: '#FF4D1C'
              }}
            >
              {isHydrated ? `${totalXP} XP` : "–"}
            </span>
          </div>
        </div>
        <p
          style={{
            fontFamily: "'Cabinet Grotesk', sans-serif",
            color: '#888888',
            fontSize: '14px'
          }}
        >
          {content.weeklyQuest.description}
        </p>

        {/* XP Progress Bar */}
        <div className="mt-5">
          <div className="flex justify-between items-end mb-2">
            <span
              style={{
                fontFamily: "'Cabinet Grotesk', sans-serif",
                fontWeight: 700,
                color: '#FFD60A',
                fontSize: '14px'
              }}
            >
              {isHydrated ? `Level ${level}` : "Level –"}
            </span>
            <span
              style={{
                fontFamily: "'Cabinet Grotesk', sans-serif",
                color: '#888888',
                fontSize: '12px'
              }}
            >
              {isHydrated ? `${xpEarned}/${xpTotal} XP` : "—"}
            </span>
          </div>
          <div
            className="w-full rounded-full overflow-hidden"
            style={{ height: '6px', background: '#1C1C1C' }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${isHydrated ? levelProgress : 0}%`, background: '#FF4D1C' }}
            />
          </div>
        </div>
      </div>

      {/* Level guidance + suggested task (from the existing Quest tasks) */}
      {guidance && learnerLevel && (
        <div className="mb-6 p-4" style={{ background: '#1C1C1C', border: '1px solid #2A2A2A', borderRadius: '12px' }}>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span
              className="px-2 py-0.5 rounded-full"
              style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 700, fontSize: '12px', color: '#0A0A0A', background: '#FF8C42' }}
            >
              {guidance.mode}
            </span>
            <span style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: '12px', color: '#AAAAAA' }}>
              Level: {levelLabel(learnerLevel)}
            </span>
          </div>
          <p style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: '13px', lineHeight: 1.5, color: '#CCCCCC' }}>
            {guidance.summary}
          </p>
          {recommendation && (
            <div className="mt-3 pt-3 flex items-center gap-3" style={{ borderTop: '0.5px solid #2A2A2A' }}>
              <div className="flex-1 min-w-0">
                <p style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: '12px', color: '#AAAAAA' }}>
                  {recommendation.atLevel ? 'Disarankan untuk levelmu' : 'Berikutnya'} · {recommendation.day.dayLabel}
                </p>
                <p style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: '14px', fontWeight: 700, lineHeight: 1.3, color: '#FAFAFA' }}>
                  {recommendation.task.title}
                </p>
              </div>
              {onOpenInFeed && (
                <button
                  onClick={() => onOpenInFeed(recommendation.task.feedKey!)}
                  className="shrink-0 px-3 rounded-lg"
                  style={{ minHeight: '40px', fontFamily: "'Cabinet Grotesk', sans-serif", fontWeight: 700, fontSize: '13px', color: '#FFFFFF', background: '#CC3B10' }}
                >
                  Buka di Feed
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 7-Day Quest Section */}
      <div className="mb-6">
        <h2
          className="uppercase mb-4"
          style={{
            fontFamily: "'Cabinet Grotesk', sans-serif",
            color: '#888888',
            fontSize: '12px',
            letterSpacing: '0.1em',
            fontWeight: 600
          }}
        >
          QUEST 7 HARI
        </h2>

        <div className="space-y-2">
          {content.weeklyQuest.days.map((day) => {
            const dayCompleted = day.tasks.every((t) => isTaskCompleted(t.id))
            const dayInProgress = day.tasks.some((t) => isTaskCompleted(t.id)) && !dayCompleted
            const isExpanded = expandedDay === day.day
            const completedCount = day.tasks.filter((t) => isTaskCompleted(t.id)).length

            return (
              <div
                key={day.day}
                className="overflow-hidden transition-all"
                style={{
                  background: '#1C1C1C',
                  border: dayCompleted
                    ? '1px solid #FF4D1C40'
                    : '0.5px solid #2A2A2A',
                  borderRadius: '12px'
                }}
              >
                {/* Day Header (clickable) */}
                <button
                  onClick={() => setExpandedDay(isExpanded ? null : day.day)}
                  className="w-full p-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    {/* Day Status Icon */}
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        background: dayCompleted
                          ? '#FF4D1C'
                          : dayInProgress
                          ? '#FF8C4220'
                          : '#2A2A2A',
                        border: dayInProgress ? '2px solid #FF8C42' : 'none'
                      }}
                    >
                      {dayCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      ) : dayInProgress ? (
                        <span
                          style={{
                            fontFamily: "'Cabinet Grotesk', sans-serif",
                            fontWeight: 700,
                            fontSize: '12px',
                            color: '#FF8C42'
                          }}
                        >
                          {completedCount}
                        </span>
                      ) : (
                        <Lock className="w-3.5 h-3.5" color="#777777" />
                      )}
                    </div>
                    <div className="text-left">
                      <p
                        style={{
                          fontFamily: "'Cabinet Grotesk', sans-serif",
                          fontWeight: 600,
                          fontSize: '12px',
                          color: '#888888',
                          letterSpacing: '0.05em',
                          textTransform: 'uppercase'
                        }}
                      >
                        {day.dayLabel}
                      </p>
                      <h3
                        style={{
                          fontFamily: "'Cabinet Grotesk', sans-serif",
                          fontWeight: 600,
                          fontSize: '14px',
                          color: dayCompleted ? '#FF4D1C' : '#FFFFFF',
                          marginTop: '2px'
                        }}
                      >
                        {day.title}
                      </h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      style={{
                        fontFamily: "'Cabinet Grotesk', sans-serif",
                        fontSize: '12px',
                        color: '#888888'
                      }}
                    >
                      {completedCount}/{day.tasks.length}
                    </span>
                    <ChevronDown
                      className="w-4 h-4 transition-transform"
                      color="#888888"
                      style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
                    />
                  </div>
                </button>

                {/* Expanded Tasks */}
                {isExpanded && (
                  <div className="px-4 pb-4 space-y-2">
                    {day.tasks.map((task) => {
                      const isCompleted = isTaskCompleted(task.id)
                      const TaskIcon = taskTypeIcons[task.type]
                      const isCapstone = isCapstoneTask(task.id)
                      const dimmed = isCompleted && !isCapstone

                      return (
                        <div
                          key={task.id}
                          className="p-3 flex items-start gap-3"
                          style={{
                            background: '#0F0F0F',
                            borderRadius: '8px',
                            border: isCapstone ? '1px solid #FFD60A60' : isCompleted ? '1px solid #FF4D1C40' : '1px solid #1C1C1C',
                            opacity: dimmed ? 0.7 : 1
                          }}
                        >
                          {/* Task Type Icon */}
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                            style={{
                              background: isCompleted ? '#FF4D1C' : '#1C1C1C',
                              border: isCompleted ? 'none' : '1px solid #2A2A2A'
                            }}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="w-4 h-4 text-white" />
                            ) : (
                              <TaskIcon className="w-3.5 h-3.5" color="#888888" />
                            )}
                          </div>

                          {/* Task Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h4
                                className={dimmed ? 'line-through' : ''}
                                style={{
                                  fontFamily: "'Cabinet Grotesk', sans-serif",
                                  fontWeight: 600,
                                  fontSize: '13px',
                                  color: isCompleted ? '#888888' : '#FFFFFF',
                                  lineHeight: '1.3'
                                }}
                              >
                                {task.title}
                              </h4>
                              <span
                                className="px-1.5 py-0.5 rounded text-xs shrink-0"
                                style={{
                                  fontFamily: "'Cabinet Grotesk', sans-serif",
                                  fontWeight: 600,
                                  color: isCompleted ? '#888888' : '#FF4D1C',
                                  background: isCompleted ? '#1C1C1C' : '#FF4D1C20',
                                  border: `1px solid ${isCompleted ? '#2A2A2A' : '#FF4D1C40'}`
                                }}
                              >
                                +{task.xpReward} XP
                              </span>
                            </div>
                            <p
                              style={{
                                fontFamily: "'Cabinet Grotesk', sans-serif",
                                fontSize: '12px',
                                color: '#888888',
                                marginBottom: '8px',
                                lineHeight: '1.4'
                              }}
                            >
                              {task.description}
                            </p>
                            {guidance && task.type === "build" && !isCapstone && (
                              <p
                                style={{
                                  fontFamily: "'Cabinet Grotesk', sans-serif",
                                  fontSize: '12px',
                                  color: '#FF8C42',
                                  marginTop: '-4px',
                                  marginBottom: '8px',
                                  lineHeight: '1.4'
                                }}
                              >
                                {guidance.mode}: {guidance.build}
                              </p>
                            )}
                            {isCapstone && capstone && (
                              <div
                                className="mb-2 p-2.5 rounded-md"
                                style={{ background: '#1C1C1C', border: '1px solid #2A2A2A' }}
                              >
                                <p style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: '12px', color: '#DDDDDD', lineHeight: 1.45 }}>
                                  {capstone.brief}
                                </p>
                                <ul className="mt-1.5 space-y-0.5">
                                  {capstone.deliverables.map((d) => (
                                    <li key={d} style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: '12px', color: '#888888' }}>
                                      • {d}
                                    </li>
                                  ))}
                                </ul>
                                {submission && (
                                  <p className="mt-2" style={{ fontFamily: "'Cabinet Grotesk', sans-serif", fontSize: '12px', color: '#FFD60A' }}>
                                    ✓ Terkirim: {submission.title} · masuk ke Skill Portfolio (privat)
                                  </p>
                                )}
                              </div>
                            )}
                            <div className="flex items-center gap-2">
                              <span
                                className="px-2 py-0.5 rounded-full text-xs"
                                style={{
                                  fontFamily: "'Cabinet Grotesk', sans-serif",
                                  fontWeight: 500,
                                  color: '#888888',
                                  background: '#1C1C1C',
                                  border: '1px solid #2A2A2A'
                                }}
                              >
                                {taskTypeLabels[task.type]}
                              </span>
                              {task.feedKey && onOpenInFeed && (
                                <button
                                  onClick={() => onOpenInFeed(task.feedKey!)}
                                  className="px-2 rounded-lg text-xs flex items-center gap-1"
                                  style={{
                                    minHeight: '40px',
                                    fontFamily: "'Cabinet Grotesk', sans-serif",
                                    fontWeight: 700,
                                    color: '#FF8C42',
                                  }}
                                >
                                  {task.type === "quiz" ? "Kerjakan di Feed" : "Buka di Feed"} →
                                </button>
                              )}
                              {isCapstone ? (
                                <button
                                  onClick={() => setSheetOpen(true)}
                                  disabled={!isCloud}
                                  title={isCloud ? undefined : "Masuk untuk mengirim karya"}
                                  className="ml-auto px-4 rounded-lg text-sm transition-all active:scale-95 disabled:opacity-50"
                                  style={{
                                  minHeight: '40px',
                                    fontFamily: "'Cabinet Grotesk', sans-serif",
                                    fontWeight: 700,
                                    background: submission ? 'transparent' : '#FFD60A',
                                    color: submission ? '#FFD60A' : '#0A0A0A',
                                    border: submission ? '1px solid #FFD60A' : 'none',
                                  }}
                                >
                                  {!isCloud ? "Masuk untuk kirim" : submission ? "Edit Karya" : "Kirim Karya"}
                                </button>
                              ) : (
                              <button
                                onClick={() => handleTaskToggle(task)}
                                className="ml-auto px-4 rounded-lg text-sm transition-all active:scale-95"
                                style={{
                                  minHeight: '40px',
                                  fontFamily: "'Cabinet Grotesk', sans-serif",
                                  fontWeight: 600,
                                  background: isCompleted ? 'transparent' : '#FF4D1C',
                                  color: isCompleted ? '#FF4D1C' : '#FFFFFF',
                                  border: isCompleted ? '1px solid #FF4D1C' : 'none',
                                }}
                              >
                                {isCompleted ? "Batal" : "Selesai"}
                              </button>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Weekly Challenge Section */}
      <div className="mb-4">
        <h2
          className="uppercase mb-4"
          style={{
            fontFamily: "'Cabinet Grotesk', sans-serif",
            color: '#888888',
            fontSize: '12px',
            letterSpacing: '0.1em',
            fontWeight: 600
          }}
        >
          WEEKLY CHALLENGE
        </h2>

        <div
          className="p-5 flex flex-col gap-4 transition-all"
          style={{
            background: '#1C1C1C',
            border: '1px solid #FFD60A',
            borderRadius: '16px'
          }}
        >
          <div className="flex items-center gap-2">
            <Trophy color="#0A0A0A" fill="#FFD60A" className="w-5 h-5 bg-[#FFD60A] rounded-sm p-0.5" />
            <span
              style={{
                fontFamily: "'Cabinet Grotesk', sans-serif",
                fontWeight: 600,
                color: '#FAFAFA',
                fontSize: '14px'
              }}
            >
              Challenge Minggu Ini
            </span>
          </div>

          <div className="flex gap-4 items-start">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg shrink-0 mt-1"
              style={{ background: '#2A2A2A' }}
            >
              <Code className="w-6 h-6" color="#FFD60A" />
            </div>

            <div className="flex-1">
              <h3
                className="text-white mb-1"
                style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: '18px'
                }}
              >
                {content.weeklyQuest.title}
              </h3>
              <p
                style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  color: '#FF8C42',
                  fontSize: '13px',
                  fontWeight: 500
                }}
              >
                {isHydrated ? `${stats.completedDays}/${stats.totalDays} hari selesai` : "—"}
              </p>
            </div>
          </div>

          <div>
            <div className="flex justify-end mb-2">
              <span
                style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  color: '#888888',
                  fontSize: '12px'
                }}
              >
                {isHydrated
                  ? `${stats.completedCount}/${stats.totalTasks} tasks`
                  : "—"}
              </span>
            </div>
            <div
              className="w-full rounded-full overflow-hidden"
              style={{ height: '6px', background: '#2A2A2A' }}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: isHydrated
                    ? `${(stats.completedCount / stats.totalTasks) * 100}%`
                    : '0%',
                  background: '#FFD60A'
                }}
              />
            </div>
          </div>

          <div
            className="pt-2 border-t border-[#2A2A2A]"
            style={{
              fontFamily: "'Cabinet Grotesk', sans-serif",
              color: '#888888',
              fontSize: '12px'
            }}
          >
            +{xpTotal} XP · Badge eksklusif
          </div>
        </div>
      </div>

      {/* Premium Lock Section */}
      <div className="mb-4">
        <div className="space-y-3">
          <div
            className="p-4 flex items-center gap-3 transition-all"
            style={{
              background: '#1C1C1C',
              opacity: 0.6,
              borderRadius: '12px'
            }}
          >
            <Lock className="w-5 h-5 shrink-0" color="#777777" />
            <h3
              style={{
                fontFamily: "'Cabinet Grotesk', sans-serif",
                fontWeight: 600,
                color: '#888888',
                fontSize: '14px'
              }}
            >
              Akses 50+ quest eksklusif
            </h3>
          </div>

          <div
            className="p-4 flex items-center justify-between"
            style={{
              background: '#1C1C1C',
              border: '1px solid #FF4D1C',
              borderRadius: '12px'
            }}
          >
            <div>
              <h3
                className="text-white mb-0.5"
                style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: '14px'
                }}
              >
                FYP Premium
              </h3>
              <p
                style={{
                  fontFamily: "'Cabinet Grotesk', sans-serif",
                  color: '#FF8C42',
                  fontSize: '13px'
                }}
              >
                Rp 29.000 / bulan
              </p>
            </div>
            {/* Payments aren't built yet: a label, not a button that does nothing. */}
            <span
              className="shrink-0"
              style={{
                border: '1px solid #FF4D1C',
                color: '#FF8C42',
                fontFamily: "'Cabinet Grotesk', sans-serif",
                fontWeight: 600,
                fontSize: '12px',
                borderRadius: '8px',
                padding: '8px 12px'
              }}
            >
              Segera hadir
            </span>
          </div>
        </div>
      </div>
      <CapstoneSheet
        open={sheetOpen}
        careerTrack={careerTrack}
        existing={submission}
        onClose={() => setSheetOpen(false)}
        onSaved={handleCapstoneSaved}
      />
    </div>
  )
}
