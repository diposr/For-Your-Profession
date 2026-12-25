"use client"

import { useId } from "react"
import { Check } from "lucide-react"

const font = "'Cabinet Grotesk', sans-serif"

/**
 * A vertical single-choice list built on native radio inputs (same `name`),
 * so arrow keys, Space and screen readers work out of the box. The input is
 * visually hidden; the card next to it shows the state with a border and a
 * check mark (not colour alone) and a visible focus outline.
 */
export default function LearnerOptions<T extends string>({
  name,
  labelledBy,
  options,
  value,
  onChange,
}: {
  /** Base `name` of the radio inputs, e.g. "level" (made unique per instance). */
  name: string
  /** Id of the visible question that names this group. */
  labelledBy: string
  options: { id: T; label: string; hint: string }[]
  value: T | null
  onChange: (value: T) => void
}) {
  // The app renders a phone-frame copy and a mobile copy of each screen, so
  // names and ids must be unique per instance or the two would form one group.
  const group = `${name}${useId().replace(/:/g, "")}`
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex flex-col gap-2.5">
      {options.map((option) => {
        const selected = value === option.id
        const id = `${group}-${option.id}`
        return (
          <label key={option.id} className="relative block cursor-pointer">
            <input
              type="radio"
              name={group}
              value={option.id}
              checked={selected}
              onChange={() => onChange(option.id)}
              aria-labelledby={`${id}-label`}
              aria-describedby={`${id}-hint`}
              className="peer sr-only"
            />
            <span
              className="w-full text-left px-4 py-3.5 rounded-xl flex items-center gap-3 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#FFD60A]"
              style={{
                background: selected ? "#FF4D1C14" : "#1C1C1C",
                border: `1px solid ${selected ? "#FF4D1C" : "#2A2A2A"}`,
                boxShadow: selected ? "inset 0 0 0 1px #FF4D1C" : "none",
              }}
            >
              <span className="flex-1 min-w-0">
                <span id={`${id}-label`} className="block" style={{ fontFamily: font, fontWeight: 700, fontSize: "15px", color: "#FAFAFA" }}>
                  {option.label}
                </span>
                <span id={`${id}-hint`} className="block mt-0.5" style={{ fontFamily: font, fontSize: "13px", color: "#AAAAAA" }}>
                  {option.hint}
                </span>
              </span>
              <span
                aria-hidden
                className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: selected ? "#FF4D1C" : "transparent", border: `1.5px solid ${selected ? "#FF4D1C" : "#555555"}` }}
              >
                {selected && <Check className="w-3.5 h-3.5" color="#FFFFFF" strokeWidth={3} />}
              </span>
            </span>
          </label>
        )
      })}
    </div>
  )
}
