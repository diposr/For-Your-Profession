"use client"

import type { ReactNode } from "react"
import { ArrowLeft } from "lucide-react"

const font = "'Cabinet Grotesk', sans-serif"

/** Header for full-screen views: back button (optional), title, optional right slot. */
export default function ScreenHeader({
  title,
  onBack,
  backLabel = "Kembali",
  right,
  reserveTop = false,
}: {
  title: string
  onBack?: () => void
  backLabel?: string
  right?: ReactNode
  reserveTop?: boolean
}) {
  return (
    <div className={`shrink-0 flex items-center gap-2 px-4 ${reserveTop ? "pt-12" : "pt-3"} pb-2`} style={{ background: "#0A0A0A" }}>
      {onBack && (
        <button
          onClick={onBack}
          aria-label={backLabel}
          className="w-10 h-10 -ml-2 flex items-center justify-center rounded-full shrink-0 focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
        >
          <ArrowLeft className="w-5 h-5" color="#FAFAFA" />
        </button>
      )}
      <h1 className="flex-1 min-w-0 truncate" style={{ fontFamily: font, fontWeight: 800, fontSize: "20px", color: "#FAFAFA", letterSpacing: "-0.01em" }}>
        {title}
      </h1>
      {right}
    </div>
  )
}
