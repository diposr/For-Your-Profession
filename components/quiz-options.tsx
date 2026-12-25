"use client"

import { Check, X } from "lucide-react"
import type { QuizSlide } from "@/lib/lessons"

const font = "'Cabinet Grotesk', sans-serif"
const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"

/**
 * Answer buttons + feedback for a micro-lesson quiz. Locks after the first
 * choice and reveals the right answer and the explanation.
 */
export default function QuizOptions({
  quiz,
  answer,
  onAnswer,
}: {
  quiz: QuizSlide
  answer?: number
  onAnswer: (choice: number) => void
}) {
  const answered = answer !== undefined
  return (
    <>
      <div className="flex flex-col gap-2">
        {quiz.options.map((option, i) => {
          const isAnswer = i === quiz.answer
          const isChosen = i === answer
          const state = !answered ? "idle" : isAnswer ? "right" : isChosen ? "wrong" : "muted"
          return (
            <button
              key={i}
              onClick={() => !answered && onAnswer(i)}
              disabled={answered}
              className="w-full text-left px-4 py-2 rounded-xl flex items-center gap-3 transition-colors"
              style={{
                minHeight: "44px",
                fontFamily: /[()"=.]/.test(option) ? mono : font,
                fontSize: "15px",
                fontWeight: 600,
                lineHeight: 1.35,
                color: state === "muted" ? "#999999" : "#FFFFFF",
                background: state === "right" ? "rgba(34,197,94,0.18)" : state === "wrong" ? "rgba(239,68,68,0.18)" : "#181818",
                border: `1px solid ${state === "right" ? "#22C55E" : state === "wrong" ? "#EF4444" : "#333333"}`,
              }}
            >
              <span className="flex-1">{option}</span>
              {state === "right" && <Check className="w-5 h-5 shrink-0" color="#22C55E" aria-label="Jawaban benar" />}
              {state === "wrong" && <X className="w-5 h-5 shrink-0" color="#EF4444" aria-label="Pilihanmu" />}
            </button>
          )
        })}
      </div>
      {answered && (
        <p className="mt-3" role="status" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#E5E5E5" }}>
          <strong style={{ color: answer === quiz.answer ? "#22C55E" : "#FF8C42" }}>
            {answer === quiz.answer ? "Benar! " : "Belum tepat. "}
          </strong>
          {quiz.explain}
        </p>
      )}
    </>
  )
}
