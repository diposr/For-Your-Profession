"use client"

import { Check } from "lucide-react"

const font = "'Cabinet Grotesk', sans-serif"

/** A vertical single-choice list (radio group) for the level / goal questions. */
export default function LearnerOptions<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  /** Accessible name of the group, e.g. "Level belajar". */
  label: string
  options: { id: T; label: string; hint: string }[]
  value: T | null
  onChange: (value: T) => void
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-col gap-2.5">
      {options.map((option) => {
        const selected = value === option.id
        return (
          <button
            key={option.id}
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.id)}
            className="w-full text-left px-4 py-3.5 rounded-xl flex items-center gap-3 transition-colors"
            style={{
              background: selected ? "#FF4D1C14" : "#1C1C1C",
              border: `1px solid ${selected ? "#FF4D1C" : "#2A2A2A"}`,
            }}
          >
            <div className="flex-1 min-w-0">
              <p style={{ fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA" }}>{option.label}</p>
              <p className="mt-0.5" style={{ fontFamily: font, fontSize: "13px", color: "#999999" }}>
                {option.hint}
              </p>
            </div>
            <span
              aria-hidden
              className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: selected ? "#FF4D1C" : "transparent", border: `1.5px solid ${selected ? "#FF4D1C" : "#444444"}` }}
            >
              {selected && <Check className="w-3.5 h-3.5" color="#FFFFFF" strokeWidth={3} />}
            </span>
          </button>
        )
      })}
    </div>
  )
}
