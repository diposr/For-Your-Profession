"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { Play, Volume2, VolumeX, ExternalLink } from "lucide-react"
import {
  EMBED_ORIGIN,
  embedUrl,
  platformLabel,
  thumbnailUrl,
  type FeedVideo as FeedVideoData,
  type ParsedVideo,
} from "@/lib/videos"

const font = "'Cabinet Grotesk', sans-serif"

type State = "loading" | "playing" | "paused"

/**
 * A creator's video played inside its Feed card, TikTok-style: it starts on
 * its own when the card scrolls into view, a tap pauses or resumes, and it
 * stops (the embed is unmounted) when the card scrolls away.
 *
 * Playback runs in the platform's official embed. A transparent layer over it
 * takes the taps (so swipes keep scrolling the Feed) and drives the player
 * through its postMessage API.
 *
 * Sound: browsers only allow autoplay with sound once the person has
 * interacted with the page, so it starts muted until then, and falls back to
 * muted if the browser blocks it anyway.
 */
export default function FeedVideo({
  video,
  active,
  soundOn,
  onSoundChange,
  actions,
}: {
  video: FeedVideoData & ParsedVideo
  active: boolean
  /** Feed-wide sound preference; null = decide from browser autoplay rules. */
  soundOn: boolean | null
  onSoundChange: (on: boolean) => void
  /** Extra rail buttons (bookmark, share). */
  actions?: ReactNode
}) {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [state, setState] = useState<State>("loading")
  const [muted, setMuted] = useState(true)
  const [src, setSrc] = useState<string | null>(null)
  const platform = platformLabel(video.platform)
  const origin = EMBED_ORIGIN[video.platform]
  const thumb = thumbnailUrl(video)

  const send = useCallback(
    (command: "play" | "pause" | "mute" | "unMute" | "restart") => {
      const win = frameRef.current?.contentWindow
      if (!win) return
      if (video.platform === "youtube") {
        if (command === "restart") {
          win.postMessage(JSON.stringify({ event: "command", func: "seekTo", args: [0, true] }), origin)
          command = "play"
        }
        const func = { play: "playVideo", pause: "pauseVideo", mute: "mute", unMute: "unMute" }[command]
        win.postMessage(JSON.stringify({ event: "command", func, args: [] }), origin)
      } else {
        win.postMessage({ type: command, value: undefined, "x-tiktok-player": true }, origin)
      }
    },
    [video.platform, origin]
  )

  // Mount the embed only while on screen; pick the starting sound state then.
  useEffect(() => {
    if (!active) {
      setSrc(null)
      setState("loading")
      return
    }
    const activated = typeof navigator !== "undefined" && Boolean(navigator.userActivation?.hasBeenActive)
    const startMuted = soundOn === null ? !activated : !soundOn || !activated
    setMuted(startMuted)
    setSrc(embedUrl(video, { muted: startMuted }))
    // soundOn is read once per activation on purpose: changes go through send()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, video])

  // Listen to the player's state events.
  useEffect(() => {
    if (!src) return
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== origin || e.source !== frameRef.current?.contentWindow) return
      let data: unknown = e.data
      if (typeof data === "string") {
        try {
          data = JSON.parse(data)
        } catch {
          return
        }
      }
      const d = data as Record<string, unknown>
      let code: number | undefined
      if (video.platform === "youtube") {
        if (d.event === "onStateChange" && typeof d.info === "number") code = d.info
        const info = d.info as Record<string, unknown> | undefined
        if (d.event === "infoDelivery" && typeof info?.playerState === "number") code = info.playerState
        if (d.event === "infoDelivery" && typeof info?.muted === "boolean") setMuted(info.muted)
      } else if (d["x-tiktok-player"] && d.type === "onStateChange" && typeof d.value === "number") {
        code = d.value
      }
      if (code === 1) setState("playing")
      else if (code === 2) setState("paused")
      // Ended: start over, like TikTok (YouTube's own loop adds playlist buttons)
      else if (code === 0 && video.platform === "youtube") send("restart")
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [src, origin, video.platform, send])

  // YouTube only reports events after a "listening" handshake; repeat it until
  // the player answers.
  const onFrameLoad = () => {
    if (video.platform !== "youtube") return
    let tries = 0
    const handshake = () => {
      frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: video.id, channel: "widget" }), origin)
    }
    handshake()
    const timer = setInterval(() => {
      if (++tries > 10 || !frameRef.current) clearInterval(timer)
      else handshake()
    }, 300)
  }

  // If the browser blocked autoplay with sound, retry muted.
  useEffect(() => {
    if (!src || state !== "loading" || muted) return
    const timer = setTimeout(() => {
      send("mute")
      send("play")
      setMuted(true)
    }, 2500)
    return () => clearTimeout(timer)
  }, [src, state, muted, send])

  const togglePlay = () => {
    if (state === "playing") {
      send("pause")
      setState("paused")
    } else {
      send("play")
      setState("playing")
    }
  }

  const toggleSound = () => {
    if (muted) {
      send("unMute")
      send("play")
    } else {
      send("mute")
    }
    setMuted(!muted)
    onSoundChange(muted)
  }

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: "#000000" }}>
      {/* Video, 9:16, filling the whole card like TikTok: when the card is
          wider than 9:16 the video is scaled up and cropped top and bottom
          instead of leaving black bars at the sides. */}
      <div className="absolute inset-0 overflow-hidden" style={{ containerType: "size" }}>
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ width: "max(100cqw, 100cqh * 9 / 16)", height: "max(100cqh, 100cqw * 16 / 9)" }}
        >
          {thumb && (
            // eslint-disable-next-line @next/next/no-img-element -- remote still from the platform
            <img src={thumb} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.6 }} />
          )}
          {src && (
            <iframe
              ref={frameRef}
              src={src}
              onLoad={onFrameLoad}
              title={`${video.title} oleh ${video.creator}`}
              className="absolute inset-0 w-full h-full"
              style={{ border: 0, pointerEvents: "none" }}
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              tabIndex={-1}
            />
          )}
        </div>
      </div>

      {/* Tap layer: pause / resume (swipes still scroll the Feed) */}
      <button
        className="absolute inset-0 w-full h-full"
        onClick={togglePlay}
        aria-label={state === "playing" ? `Jeda video: ${video.title}` : `Putar video: ${video.title}`}
        style={{ background: "transparent" }}
      />

      {active && state === "paused" && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden>
          <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "rgba(0,0,0,0.55)" }}>
            <Play className="w-8 h-8 ml-1" color="#FFFFFF" fill="#FFFFFF" />
          </div>
        </div>
      )}

      {/* Bottom: credit + rail */}
      <div
        className="absolute bottom-0 left-0 right-0 flex items-end gap-3 px-4 pb-4 pt-16 pointer-events-none"
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.5) 55%, transparent 100%)" }}
      >
        <div className="flex-1 min-w-0">
          <span
            className="inline-block px-2.5 py-0.5 rounded-full mb-2"
            style={{ fontFamily: font, fontSize: "11px", fontWeight: 700, background: "#FF4D1C", color: "#FFFFFF" }}
          >
            {video.skillTag}
          </span>
          <p style={{ fontFamily: font, fontWeight: 700, fontSize: "16px", lineHeight: 1.3, color: "#FFFFFF" }}>{video.title}</p>
          <p className="mt-1" style={{ fontFamily: font, fontSize: "12px", color: "#CCCCCC" }}>
            Video milik {video.creator} · {platform}
          </p>
        </div>
        <div className="flex flex-col items-center gap-1 -mr-2 pointer-events-auto">
          <button
            onClick={toggleSound}
            aria-label={muted ? "Nyalakan suara" : "Matikan suara"}
            aria-pressed={!muted}
            className="w-10 h-10 flex items-center justify-center"
            style={{ color: "#FFFFFF", filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.85))" }}
          >
            {muted ? <VolumeX className="h-[22px] w-[22px]" /> : <Volume2 className="h-[22px] w-[22px]" />}
          </button>
          {actions}
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Buka di ${platform}`}
            className="w-10 h-10 flex items-center justify-center"
            style={{ color: "#FFFFFF", filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.85))" }}
          >
            <ExternalLink className="h-[22px] w-[22px]" />
          </a>
        </div>
      </div>
    </div>
  )
}
