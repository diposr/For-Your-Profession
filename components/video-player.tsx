"use client"

import { useEffect, useRef } from "react"
import { X, ExternalLink } from "lucide-react"
import { embedUrl, platformLabel, type FeedVideo, type ParsedVideo } from "@/lib/videos"

const font = "'Cabinet Grotesk', sans-serif"

/**
 * Full-screen overlay that plays a creator's post through the platform's
 * official embed, with credit and a link back to the original.
 */
export default function VideoPlayer({
  video,
  onClose,
  reserveTop = false,
}: {
  video: FeedVideo & ParsedVideo
  onClose: () => void
  /** Leave room at the top for the ?demo=1 overlay pill. */
  reserveTop?: boolean
}) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const platform = platformLabel(video.platform)

  useEffect(() => {
    dialogRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Video: ${video.title}`}
      tabIndex={-1}
      className="absolute inset-0 z-40 flex flex-col outline-none"
      style={{ background: "#000000" }}
    >
      {/* Header */}
      <div className={`flex items-center gap-2 px-3 pb-2 ${reserveTop ? "pt-16" : "pt-3"}`}>
        <div className="flex-1 min-w-0">
          <p className="truncate" style={{ fontFamily: font, fontSize: "14px", fontWeight: 700, color: "#FFFFFF" }}>
            {video.title}
          </p>
          <p className="truncate" style={{ fontFamily: font, fontSize: "12px", color: "#AAAAAA" }}>
            {video.creator} · {platform}
          </p>
        </div>
        <button onClick={onClose} aria-label="Tutup video" className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ color: "#FFFFFF" }}>
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Player: 9:16, as large as fits */}
      <div className="flex-1 min-h-0 flex items-center justify-center px-2">
        <div className="h-full max-w-full" style={{ aspectRatio: "9 / 16" }}>
          <iframe
            src={embedUrl(video)}
            title={`${video.title} oleh ${video.creator}`}
            className="w-full h-full rounded-xl"
            style={{ border: 0, background: "#111111" }}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </div>

      {/* Credit */}
      <div className="px-4 pt-2 pb-3 flex items-center justify-between gap-3">
        <p style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.4, color: "#999999" }}>
          Video milik {video.creator}, diputar dari {platform}.
        </p>
        <a
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 flex items-center gap-1.5 px-3 rounded-full"
          style={{ minHeight: "40px", fontFamily: font, fontSize: "13px", fontWeight: 700, color: "#FFFFFF", border: "1px solid #444444" }}
        >
          Buka di {platform} <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  )
}
