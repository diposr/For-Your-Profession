/**
 * FYP logo for the app's dark UI.
 *  - "wordmark": road mark + "FYP / For Your Profession" in light text
 *  - "mark": the road mark alone (compact headers)
 * Assets are generated into /public from the designer's source files.
 * Plain <img> so it also works in server components and the pre-hydration splash.
 */
const ASSETS = {
  wordmark: { src: "/logo-wordmark-light.png", ratio: 1014 / 400 },
  mark: { src: "/logo-mark.png", ratio: 559 / 512 },
} as const

interface BrandLogoProps {
  variant?: keyof typeof ASSETS
  /** Rendered height in px; width follows the logo's aspect ratio. */
  height: number
  className?: string
  /** Set false when the logo sits next to visible "FYP" text. */
  labelled?: boolean
}

export default function BrandLogo({ variant = "wordmark", height, className, labelled = true }: BrandLogoProps) {
  const { src, ratio } = ASSETS[variant]
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={labelled ? "FYP — For Your Profession" : ""}
      aria-hidden={labelled ? undefined : true}
      width={Math.round(height * ratio)}
      height={height}
      className={className}
      style={{ height, width: "auto", maxWidth: "100%" }}
      decoding="async"
      draggable={false}
    />
  )
}
