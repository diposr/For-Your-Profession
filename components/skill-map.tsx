"use client"

import { Check, Minus } from "lucide-react"
import { GROUP_LABELS, GROUP_ORDER, type CompetencyEvidence, type RequiredCompetency } from "@/lib/competencies"
import type { CompetencyProgress } from "@/lib/skill-progress"

const font = "'Cabinet Grotesk', sans-serif"

function PriorityBadge({ c }: { c: RequiredCompetency }) {
  if (c.priority === "supporting") return null
  const jd = c.priority === "jd"
  return (
    <span
      className="shrink-0 rounded-full px-2 py-0.5"
      style={{
        fontFamily: font,
        fontSize: "11px",
        fontWeight: 700,
        color: jd ? "#0A0A0A" : "#FF8C42",
        background: jd ? "#FFD60A" : "rgba(255,140,66,0.12)",
      }}
    >
      {jd ? "Dari lowongan" : "Inti"}
    </span>
  )
}

function State({ done, label }: { done: boolean; label: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5"
      style={{
        fontFamily: font,
        fontSize: "11px",
        fontWeight: 600,
        color: done ? "#7BE0A0" : "#8A8A8A",
        border: `1px solid ${done ? "rgba(34,197,94,0.45)" : "#2E2E2E"}`,
      }}
    >
      {done ? <Check className="w-3 h-3" strokeWidth={3} aria-hidden /> : <Minus className="w-3 h-3" aria-hidden />}
      {label}
      <span className="sr-only">{done ? ": sudah" : ": belum"}</span>
    </span>
  )
}

/**
 * The competencies a target job needs, grouped technical / analytical /
 * communication. Preview mode (onboarding) shows what is required and why;
 * progress mode adds what the learner has done for each, as separate states.
 */
export default function SkillMap({
  required,
  progress,
  evidence = [],
  unmapped = [],
}: {
  required: readonly RequiredCompetency[]
  /** Progress mode when given (same order as `required`). */
  progress?: readonly CompetencyProgress[]
  evidence?: readonly CompetencyEvidence[]
  unmapped?: readonly string[]
}) {
  const byId = new Map(progress?.map((p) => [p.competency.id, p]))
  const matched = new Map(evidence.map((e) => [e.id, e.matched]))

  return (
    <div className="flex flex-col gap-5">
      {GROUP_ORDER.map((group) => {
        const items = required.filter((c) => c.group === group)
        if (!items.length) return null
        return (
          <section key={group} aria-label={`Skill ${GROUP_LABELS[group]}`}>
            <h3 className="mb-2" style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#999999" }}>
              {GROUP_LABELS[group].toUpperCase()}
            </h3>
            <ul className="flex flex-col gap-2">
              {items.map((c) => {
                const p = byId.get(c.id)
                const terms = matched.get(c.id)
                return (
                  <li key={c.id} className="p-3 rounded-xl" style={{ background: "#151515", border: "1px solid #262626" }}>
                    <div className="flex items-start justify-between gap-2">
                      <p style={{ fontFamily: font, fontSize: "15px", fontWeight: 700, color: "#FAFAFA", lineHeight: 1.3 }}>{c.label}</p>
                      <PriorityBadge c={c} />
                    </div>
                    <p className="mt-0.5" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.45, color: "#AAAAAA" }}>
                      {c.description}
                    </p>
                    {terms && (
                      <p className="mt-1" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.4, color: "#BBBBBB" }}>
                        Ditemukan: {terms.map((t) => `“${t}”`).join(", ")}
                      </p>
                    )}
                    {p && (
                      <>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          <State done={p.studied} label="Materi" />
                          <State done={p.quizPassed} label="Kuis" />
                          <State done={p.practiced} label="Latihan" />
                          <State done={p.demonstrated} label="Terbukti di kerja" />
                        </div>
                        {p.lessons === 0 && (
                          <p className="mt-1.5" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.4, color: "#8A8A8A" }}>
                            {p.videos > 0 ? `Belum ada materi FYP; ada ${p.videos} video kreator di Feed.` : "Belum ada materi FYP untuk skill ini."}
                          </p>
                        )}
                      </>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
      {unmapped.length > 0 && (
        <p style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.5, color: "#BBBBBB" }}>
          Disebut di lowongan, belum ada di peta FYP: <span style={{ color: "#FAFAFA" }}>{unmapped.join(", ")}</span>
        </p>
      )}
    </div>
  )
}
