import { useId } from "react"

/**
 * FYP loading indicator: the logo mark only, no text.
 *
 * Motion, one 2.8 s loop (CSS in app/globals.css, .fyp-loader*):
 * 1. The white road draws itself from the bottom-left up to the flag pole,
 *    while the whole mark slowly grows (to 108%).
 * 2. When the road arrives, the flag shines: it lights up warm white, a
 *    glow blooms behind it and a sparkle pops.
 * 3. Once the shine is over the mark eases back to its normal size, the
 *    road fades, and the loop starts again.
 * With prefers-reduced-motion the full logo is shown and only breathes.
 *
 * Layers (made from public/logo-mark.png): the ribbon + flag without the
 * road, the road alone (white on transparent), and a lit copy of the flag.
 * The road is painted as a pattern on a thick stroke that follows the
 * road's centre line, so animating stroke-dashoffset reveals it in order.
 * useId keeps the SVG ids unique when a screen is rendered twice; it is
 * allowed in server components, so the first-paint splash can use this.
 */

export const LOADER_IMAGES = {
  base: "/logo-loader-base.png",
  road: "/logo-loader-road.png",
  flag: "/logo-loader-flag.png",
}

const VIEW_W = 559
const VIEW_H = 512

/** Centre line of the road, bottom-left (start) to the foot of the flag pole, in viewBox units. */
const ROAD_PATH =
  "M96 424C100 419.2 112.7 403.8 120 395C127.3 386.2 133.2 378.5 140 371C146.8 363.5 153.5 357 161 350" +
  "C168.5 343 176 335.5 185 329C194 322.5 205 316.5 215 311C225 305.5 235 301 245 296C255 291 265 285.5 275 281" +
  "C285 276.5 297 272.3 305 269C313 265.7 318 263.8 323 261C328 258.2 332.3 255.5 335 252C337.7 248.5 338.5 243.8 339 240" +
  "C339.5 236.2 339.2 232.5 338 229C336.8 225.5 335 222.2 332 219C329 215.8 324.7 212.7 320 210C315.3 207.3 309.7 205.2 304 203" +
  "C298.3 200.8 291.5 199.2 286 197C280.5 194.8 274 192.8 271 190C268 187.2 266.2 183 268 180C269.8 177 275.7 174.2 282 172" +
  "C288.3 169.8 297.3 168.7 306 167C314.7 165.3 325 163.7 334 162C343 160.3 352.3 158.5 360 157C367.7 155.5 374 154.5 380 153" +
  "C386 151.5 393.3 148.8 396 148"

/** Four-point sparkle centred on 0,0. */
const SPARKLE = "M0-24C2-6 6-2 24 0C6 2 2 6 0 24C-2 6-6 2-24 0C-6-2-2-6 0-24Z"

interface LogoLoaderProps {
  /** Rendered height in px; width follows the mark's ratio. */
  size?: number
  /** Announced to screen readers. */
  label?: string
  className?: string
}

export default function LogoLoader({ size = 72, label = "Memuat", className = "" }: LogoLoaderProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const roadId = `fyp-road-${uid}`
  const glowId = `fyp-glow-${uid}`

  return (
    <div role="status" className={`flex items-center justify-center ${className}`}>
      <span aria-hidden className="fyp-loader" style={{ width: Math.round((size * VIEW_W) / VIEW_H), height: size }}>
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} focusable="false">
          <defs>
            <pattern id={roadId} patternUnits="userSpaceOnUse" width={VIEW_W} height={VIEW_H}>
              <image href={LOADER_IMAGES.road} width={VIEW_W} height={VIEW_H} preserveAspectRatio="none" />
            </pattern>
            <radialGradient id={glowId}>
              <stop offset="0" stopColor="#FFF6DA" stopOpacity="1" />
              <stop offset="0.35" stopColor="#FFD60A" stopOpacity="0.68" />
              <stop offset="0.7" stopColor="#FF8C42" stopOpacity="0.22" />
              <stop offset="1" stopColor="#FF4D1C" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Glow behind the flag */}
          <ellipse className="fyp-loader__glow" cx="430" cy="58" rx="135" ry="120" fill={`url(#${glowId})`} />

          {/* Ribbon + flag, road removed */}
          <image href={LOADER_IMAGES.base} width={VIEW_W} height={VIEW_H} preserveAspectRatio="none" />

          {/* The road, revealed along its centre line */}
          <g className="fyp-loader__road">
            <path
              className="fyp-loader__trace"
              d={ROAD_PATH}
              fill="none"
              stroke={`url(#${roadId})`}
              strokeWidth="66"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Flag lighting up */}
          <image className="fyp-loader__lit" href={LOADER_IMAGES.flag} x="370" y="12" width="122" height="140" preserveAspectRatio="none" />

          {/* Sparkles at the flag */}
          <g transform="translate(500 26)">
            <path className="fyp-loader__spark" d={SPARKLE} fill="#FFF8E6" />
          </g>
          <g transform="translate(366 8) scale(0.55)">
            <path className="fyp-loader__spark fyp-loader__spark--late" d={SPARKLE} fill="#FFF8E6" />
          </g>
        </svg>
      </span>
      <span className="sr-only">{label}</span>
    </div>
  )
}

/** Full-screen variant on the app background, for page-level loading. */
export function FullScreenLoader({ label = "Memuat FYP" }: { label?: string }) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center" style={{ background: "#0A0A0A" }}>
      <LogoLoader size={88} label={label} />
    </div>
  )
}
