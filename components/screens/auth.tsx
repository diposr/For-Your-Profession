"use client"

import { track } from "@/lib/analytics-client"
import { useState, type FormEvent } from "react"
import { ArrowLeft, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import BrandLogo from "@/components/brand-logo"

type Mode = "sign-in" | "sign-up"

const font = "'Cabinet Grotesk', sans-serif"
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const inputStyle: React.CSSProperties = {
  fontFamily: font,
  background: "#1C1C1C",
  border: "1px solid #2A2A2A",
  borderRadius: "12px",
  color: "#FAFAFA",
  fontSize: "15px",
  padding: "12px 14px",
  width: "100%",
  outline: "none",
}

const labelStyle: React.CSSProperties = {
  fontFamily: font,
  fontSize: "12px",
  fontWeight: 600,
  color: "#888888",
  letterSpacing: "0.04em",
}

/** Translate common Supabase auth errors into short Indonesian messages. */
function friendlyError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes("invalid login credentials")) return "Email atau password salah."
  if (m.includes("already registered") || m.includes("already been registered"))
    return "Email ini sudah terdaftar. Silakan masuk."
  if (m.includes("email not confirmed")) return "Email belum dikonfirmasi. Cek inbox kamu."
  if (m.includes("rate limit")) return "Terlalu banyak percobaan. Tunggu sebentar."
  if (m.includes("password")) return "Password minimal 8 karakter."
  return "Terjadi kesalahan. Coba lagi."
}

/**
 * `intro`: why sign-in is asked right now (e.g. the skill they searched).
 * `onBack`: back to the search screen.
 */
export default function AuthScreen({ intro, onBack }: { intro?: string; onBack?: () => void } = {}) {
  const [mode, setMode] = useState<Mode>("sign-up")
  const [displayName, setDisplayName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const isSignUp = mode === "sign-up"

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)

    const name = displayName.trim()
    const mail = email.trim().toLowerCase()
    if (isSignUp && (name.length < 1 || name.length > 60)) {
      return setError("Nama wajib diisi (maks. 60 karakter).")
    }
    if (!EMAIL_RE.test(mail)) return setError("Format email tidak valid.")
    if (password.length < 8) return setError("Password minimal 8 karakter.")

    setSubmitting(true)
    const supabase = createClient()
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: mail,
          password,
          options: { data: { display_name: name } },
        })
        if (error) return setError(friendlyError(error.message))
        // No personal data in the event: name and email never leave this form.
        track("signup_completed", { result: data.session ? "signed_in" : "needs_confirmation" })
        if (!data.session) {
          // Project has email confirmation enabled.
          setNotice("Cek email kamu untuk konfirmasi akun, lalu masuk.")
          setMode("sign-in")
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: mail, password })
        if (error) return setError(friendlyError(error.message))
      }
      // On success, useAuth picks up the session and the app moves on.
    } catch {
      setError("Tidak bisa terhubung ke server. Cek koneksi kamu.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="min-h-screen md:min-h-0 md:h-full flex flex-col px-5 py-12 safe-area-inset-top safe-area-inset-bottom"
      style={{ background: "#0A0A0A" }}
    >
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="self-start -mt-8 mb-4 flex items-center gap-1.5 h-10 pr-3 rounded-lg focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
          style={{ fontFamily: font, fontSize: "14px", fontWeight: 600, color: "#BBBBBB" }}
        >
          <ArrowLeft className="w-5 h-5" aria-hidden /> Kembali
        </button>
      )}
      <div className="text-center mb-10">
        <h1 className="flex justify-center">
          <BrandLogo height={64} />
        </h1>
        <p style={{ fontFamily: font, color: "#888888", fontSize: "15px", marginTop: "8px" }}>
          {isSignUp
            ? "Buat akun untuk menyimpan progres dan portofolio kamu."
            : "Masuk untuk melanjutkan belajar."}
        </p>
        {intro && (
          <p className="mt-3 px-3 py-2 rounded-xl" style={{ fontFamily: font, color: "#FFD60A", fontSize: "14px", background: "#FFD60A14", border: "1px solid #FFD60A33" }}>
            {intro}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 flex-1">
        {isSignUp && (
          <label className="flex flex-col gap-1.5">
            <span style={labelStyle}>NAMA</span>
            <input
              type="text"
              autoComplete="name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={60}
              style={inputStyle}
              placeholder="Nama yang tampil di portofolio"
            />
          </label>
        )}

        <label className="flex flex-col gap-1.5">
          <span style={labelStyle}>EMAIL</span>
          <input
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
            placeholder="kamu@email.com"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span style={labelStyle}>PASSWORD</span>
          <input
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
            placeholder="Minimal 8 karakter"
          />
        </label>

        {error && (
          <p role="alert" style={{ fontFamily: font, color: "#FF6B6B", fontSize: "13px" }}>
            {error}
          </p>
        )}
        {notice && (
          <p role="status" style={{ fontFamily: font, color: "#FFD60A", fontSize: "13px" }}>
            {notice}
          </p>
        )}

        <div className="mt-auto flex flex-col gap-3 pt-6">
          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 flex items-center justify-center gap-2 transition-all disabled:opacity-60"
            style={{
              background: "#FF4D1C",
              borderRadius: "12px",
              fontFamily: font,
              fontWeight: 700,
              color: "#FFFFFF",
              fontSize: "16px",
            }}
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSignUp ? "Daftar" : "Masuk"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode(isSignUp ? "sign-in" : "sign-up")
              setError(null)
              setNotice(null)
            }}
            style={{ fontFamily: font, color: "#888888", fontSize: "14px" }}
          >
            {isSignUp ? "Sudah punya akun? " : "Belum punya akun? "}
            <span style={{ color: "#FF4D1C", fontWeight: 600 }}>
              {isSignUp ? "Masuk" : "Daftar"}
            </span>
          </button>
        </div>
      </form>
    </div>
  )
}
