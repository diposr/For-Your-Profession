"use client"

import { useEffect, useId, useRef, useState } from "react"
import { Check, X, Info } from "lucide-react"
import ScreenHeader from "@/components/screen-header"
import { useActivity } from "@/hooks/use-activity"
import { useTarget } from "@/hooks/use-target"
import { DEMO_PAUSE_EVENT } from "@/hooks/use-demo-mode"
import { track } from "@/lib/analytics-client"
import { getChallenge, gradeChallenge, type ChallengeAnswers, type ChallengeQuestion, type ChallengeResult, type ChallengeRow } from "@/lib/challenge"
import { findCompetency } from "@/lib/competencies"

const font = "'Cabinet Grotesk', sans-serif"
const label = { fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#999999" } as const

function OrdersChart({ data }: { data: readonly ChallengeRow[] }) {
  const max = Math.max(...data.map((d) => d.orders))
  const w = 320
  const h = 170
  const barW = 34
  const gap = (w - data.length * barW) / (data.length + 1)
  const summary = data.map((d) => `${d.month} ${d.orders}`).join(", ")
  return (
    <svg viewBox={`0 0 ${w} ${h + 36}`} className="w-full" role="img" aria-label={`Grafik batang jumlah pesanan per bulan: ${summary}`}>
      <line x1="0" y1={h} x2={w} y2={h} stroke="#333333" />
      {data.map((d, i) => {
        const bh = Math.round((d.orders / max) * (h - 24))
        const x = gap + i * (barW + gap)
        return (
          <g key={d.month}>
            <rect x={x} y={h - bh} width={barW} height={bh} rx="4" fill={d.month === "Agu" ? "#FF8C42" : "#FF4D1C"} opacity={d.month === "Agu" ? 1 : 0.85} />
            <text x={x + barW / 2} y={h - bh - 6} textAnchor="middle" fill="#DDDDDD" fontSize="11" fontFamily="sans-serif">
              {d.orders}
            </text>
            <text x={x + barW / 2} y={h + 16} textAnchor="middle" fill="#999999" fontSize="11" fontFamily="sans-serif">
              {d.month}
            </text>
          </g>
        )
      })}
      <text x="0" y={h + 34} fill="#777777" fontSize="10" fontFamily="sans-serif">
        Jumlah pesanan per bulan (data fiktif)
      </text>
    </svg>
  )
}

function Feedback({ correct, text }: { correct: boolean; text: string }) {
  return (
    <p
      className="mt-2 p-3 rounded-lg flex items-start gap-2"
      style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.5, color: "#E5E5E5", background: correct ? "rgba(34,197,94,0.10)" : "rgba(255,107,107,0.10)", border: `1px solid ${correct ? "rgba(34,197,94,0.35)" : "rgba(255,107,107,0.35)"}` }}
    >
      {correct ? <Check className="w-4 h-4 shrink-0 mt-0.5" color="#22C55E" strokeWidth={3} aria-hidden /> : <X className="w-4 h-4 shrink-0 mt-0.5" color="#FF6B6B" strokeWidth={3} aria-hidden />}
      <span>
        <span className="sr-only">{correct ? "Benar. " : "Belum tepat. "}</span>
        {text}
      </span>
    </p>
  )
}

/**
 * A mini work challenge with fictional data. Choice and number answers are
 * checked automatically; the written recommendation is self-checked against
 * a checklist and never stored or sent anywhere.
 */
export default function ChallengeScreen({ challengeId, onBack }: { challengeId: string; onBack: () => void }) {
  const challenge = getChallenge(challengeId)
  const { recordChallenge, activity } = useActivity()
  const target = useTarget()
  const [answers, setAnswers] = useState<ChallengeAnswers>({})
  const [checks, setChecks] = useState<Record<number, boolean>>({})
  const [result, setResult] = useState<ChallengeResult | null>(null)
  const started = useRef(false)
  const ids = useId()
  const resultRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: true }))
    if (challenge && !started.current) {
      started.current = true
      track("work_challenge_started", { content_id: challenge.id, content_category: "practice" })
    }
    return () => {
      window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: false }))
    }
  }, [challenge])

  if (!challenge) {
    return (
      <div className="h-full flex flex-col" style={{ background: "#0A0A0A" }}>
        <ScreenHeader title="Tantangan" onBack={onBack} />
        <p className="px-5" style={{ fontFamily: font, color: "#999999" }}>
          Tantangan tidak ditemukan.
        </p>
      </div>
    )
  }

  const live = gradeChallenge(challenge, answers)
  const previous = activity.challenges[challenge.id]
  const submitted = result !== null
  const set = (id: string, value: number | string) => !submitted && setAnswers((a) => ({ ...a, [id]: value }))

  const submit = () => {
    const graded = gradeChallenge(challenge, answers)
    if (!graded.complete) return
    setResult(graded)
    recordChallenge(challenge.id, graded.correct, graded.graded)
    track("work_challenge_completed", { content_id: challenge.id, content_category: "practice", score: graded.correct })
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }))
  }

  const verdict = (q: ChallengeQuestion) => result?.perQuestion.find((p) => p.id === q.id)?.correct ?? null

  return (
    <div className="h-full flex flex-col" style={{ background: "#0A0A0A" }}>
      <ScreenHeader title="Tantangan kerja mini" onBack={onBack} />
      <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-8">
        <h2 style={{ fontFamily: font, fontWeight: 800, fontSize: "22px", lineHeight: 1.25, color: "#FFFFFF" }}>{challenge.title}</h2>
        <p className="mt-3 p-3 rounded-xl" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.55, color: "#E5E5E5", background: "#151515", border: "1px solid #262626" }}>
          <span className="block mb-1" style={label}>
            PESAN DARI MANAJER
          </span>
          {challenge.brief}
        </p>
        <p className="mt-2 flex items-start gap-1.5" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#999999" }}>
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden />
          {challenge.context}
        </p>

        <div className="mt-4 overflow-x-auto rounded-xl" style={{ border: "1px solid #262626" }}>
          <table className="w-full text-left" style={{ fontFamily: font, fontSize: "13px", color: "#E5E5E5" }}>
            <caption className="sr-only">Data penjualan Juli sampai Desember (fiktif)</caption>
            <thead style={{ background: "#1A1A1A", color: "#999999" }}>
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">Bulan</th>
                <th scope="col" className="px-3 py-2 font-semibold text-right">Pesanan</th>
                <th scope="col" className="px-3 py-2 font-semibold text-right">Pendapatan (Rp juta)</th>
              </tr>
            </thead>
            <tbody>
              {challenge.data.map((row) => (
                <tr key={row.month} style={{ borderTop: "1px solid #222222" }}>
                  <th scope="row" className="px-3 py-1.5 font-medium">{row.month}</th>
                  <td className="px-3 py-1.5 text-right">{row.orders.toLocaleString("id-ID")}</td>
                  <td className="px-3 py-1.5 text-right">{row.revenueMillions.toLocaleString("id-ID", { minimumFractionDigits: 2 })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ol className="mt-6 flex flex-col gap-6">
          {challenge.questions.map((q, n) => {
            const v = verdict(q)
            return (
              <li key={q.id}>
                <p className="mb-2" style={label}>
                  SOAL {n + 1} DARI {challenge.questions.length}
                </p>
                {q.kind === "choice" && (
                  <fieldset>
                    {q.chart === "orders" && <OrdersChart data={challenge.data} />}
                    <legend className="mb-2" style={{ fontFamily: font, fontSize: "16px", fontWeight: 700, lineHeight: 1.4, color: "#FAFAFA" }}>
                      {q.prompt}
                    </legend>
                    <div className="flex flex-col gap-2">
                      {q.options.map((option, i) => {
                        const chosen = answers[q.id] === i
                        const isAnswer = submitted && i === q.answer
                        return (
                          <label
                            key={i}
                            className="flex items-start gap-3 p-3 rounded-xl cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#FFD60A]"
                            style={{
                              background: chosen ? "rgba(255,77,28,0.12)" : "#161616",
                              border: `1px solid ${isAnswer ? "#22C55E" : chosen ? "#FF4D1C" : "#2A2A2A"}`,
                            }}
                          >
                            <input
                              type="radio"
                              name={`${ids}-${q.id}`}
                              checked={chosen}
                              disabled={submitted}
                              onChange={() => set(q.id, i)}
                              className="mt-1 accent-[#FF4D1C]"
                            />
                            <span style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.45, color: "#E5E5E5" }}>{option}</span>
                          </label>
                        )
                      })}
                    </div>
                    {v !== null && <Feedback correct={v} text={q.explanation} />}
                  </fieldset>
                )}
                {q.kind === "number" && (
                  <div>
                    <label htmlFor={`${ids}-${q.id}`} className="block mb-2" style={{ fontFamily: font, fontSize: "16px", fontWeight: 700, lineHeight: 1.4, color: "#FAFAFA" }}>
                      {q.prompt}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id={`${ids}-${q.id}`}
                        inputMode="decimal"
                        value={typeof answers[q.id] === "string" ? (answers[q.id] as string) : ""}
                        onChange={(e) => set(q.id, e.target.value.slice(0, 20))}
                        disabled={submitted}
                        placeholder="mis. 70"
                        className="w-32 h-11 px-3 rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
                        style={{ background: "#1C1C1C", border: "1px solid #333333", color: "#FAFAFA", fontFamily: font, fontSize: "16px" }}
                      />
                      <span style={{ fontFamily: font, fontSize: "14px", color: "#AAAAAA" }}>{q.unit}</span>
                    </div>
                    {v !== null && <Feedback correct={v} text={q.explanation} />}
                  </div>
                )}
                {q.kind === "text" && (
                  <div>
                    <label htmlFor={`${ids}-${q.id}`} className="block mb-2" style={{ fontFamily: font, fontSize: "16px", fontWeight: 700, lineHeight: 1.4, color: "#FAFAFA" }}>
                      {q.prompt}
                    </label>
                    <textarea
                      id={`${ids}-${q.id}`}
                      rows={4}
                      maxLength={600}
                      value={typeof answers[q.id] === "string" ? (answers[q.id] as string) : ""}
                      onChange={(e) => set(q.id, e.target.value)}
                      disabled={submitted}
                      className="w-full p-3 rounded-xl outline-none resize-y focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
                      style={{ background: "#1C1C1C", border: "1px solid #333333", color: "#FAFAFA", fontFamily: font, fontSize: "14px", lineHeight: 1.5 }}
                    />
                    <p style={{ fontFamily: font, fontSize: "12px", color: "#888888" }}>
                      Minimal {q.minChars} karakter. Tulisanmu tidak disimpan dan tidak dikirim ke mana pun.
                    </p>
                    {submitted && (
                      <div className="mt-3 p-3 rounded-xl" style={{ background: "#151515", border: "1px solid #262626" }}>
                        <p className="mb-2" style={label}>
                          CEK SENDIRI REKOMENDASIMU
                        </p>
                        {q.checklist.map((item, i) => (
                          <label key={i} className="flex items-center gap-2 py-1 cursor-pointer" style={{ fontFamily: font, fontSize: "14px", color: "#E5E5E5" }}>
                            <input type="checkbox" checked={Boolean(checks[i])} onChange={(e) => setChecks((c) => ({ ...c, [i]: e.target.checked }))} className="accent-[#22C55E]" />
                            {item}
                          </label>
                        ))}
                        <p className="mt-3 mb-1" style={label}>
                          CONTOH JAWABAN YANG KUAT
                        </p>
                        <p style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.55, color: "#DDDDDD" }}>{q.example}</p>
                      </div>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ol>

        {!submitted ? (
          <>
            <button
              onClick={submit}
              disabled={!live.complete}
              className="w-full h-12 mt-6 rounded-xl disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD60A]"
              style={{ background: "#FF4D1C", fontFamily: font, fontWeight: 700, fontSize: "16px", color: "#FFFFFF" }}
            >
              Kirim jawaban
            </button>
            {!live.complete && (
              <p className="mt-2 text-center" style={{ fontFamily: font, fontSize: "12px", color: "#888888" }}>
                Jawab semua soal untuk melihat pembahasan.
              </p>
            )}
            {previous && (
              <p className="mt-2 text-center" style={{ fontFamily: font, fontSize: "12px", color: "#888888" }}>
                Hasil terbaikmu sebelumnya: {previous.correct}/{previous.graded}
              </p>
            )}
          </>
        ) : (
          <div ref={resultRef} className="mt-6 p-4 rounded-xl" style={{ background: "rgba(255,214,10,0.08)", border: "1px solid rgba(255,214,10,0.35)" }}>
            <p style={{ fontFamily: font, fontWeight: 800, fontSize: "18px", color: "#FFFFFF" }}>
              {result.correct}/{result.graded} jawaban otomatis benar
            </p>
            <p className="mt-1" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#DDDDDD" }}>
              Skill yang kamu latih:{" "}
              {challenge.competencies.map((id) => findCompetency(target.goal.track, id)?.label ?? id).join(", ")}. Tercatat sebagai &ldquo;Latihan&rdquo; di Progres.
            </p>
            <p className="mt-2" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#999999" }}>
              Ini latihan dengan data fiktif, bukan pengalaman kerja dan bukan penilaian kesiapan kerja.
            </p>
            <button
              onClick={onBack}
              className="w-full h-11 mt-4 rounded-xl focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
              style={{ background: "#1C1C1C", border: "1px solid #333333", fontFamily: font, fontWeight: 700, color: "#FAFAFA" }}
            >
              Selesai
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
