import LogoLoader from "@/components/logo-loader"

/**
 * Landing Splash - server-rendered, visible on first paint before the app
 * hydrates. Shows only the animated FYP logo mark (no text); the splash
 * controller fades it out once the app is ready.
 */
export default function LandingSplash() {
  return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ background: "#0A0A0A" }}>
      <LogoLoader size={88} label="Memuat FYP" />
    </div>
  )
}
