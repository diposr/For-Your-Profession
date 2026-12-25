import BrandLogo from "@/components/brand-logo"

/**
 * Landing Splash - Server-rendered branded intro screen
 * Shows immediately on page load before client hydration completes.
 * Displays FYP branding, tagline, and a loading indicator.
 */
export default function LandingSplash() {
  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center px-4"
      style={{ background: '#131313' }}
    >
      {/* Logo/Wordmark */}
      <div className="flex flex-col items-center gap-6 mb-8">
        <h1 className="flex justify-center">
          <BrandLogo height={96} />
        </h1>

        {/* Tagline */}
        <p
          className="text-xl text-center max-w-md"
          style={{
            fontFamily: "'Cabinet Grotesk', sans-serif",
            color: '#A0A0A0',
            fontWeight: 400,
            lineHeight: '1.5',
          }}
        >
          Scroll Smarter, Learn Faster
        </p>

        {/* Accent line */}
        <div
          className="w-16 h-1"
          style={{ background: '#FF4D1C', borderRadius: '2px' }}
        />
      </div>

      {/* Loading indicator: the splash fades out on its own once the app is ready,
          so it shows progress rather than a button that can't be pressed. */}
      <div role="status" aria-label="Memuat FYP" className="flex items-center gap-2">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ background: '#FF4D1C', animationDelay: `${i * 150}ms` }}
          />
        ))}
      </div>
    </div>
  )
}
