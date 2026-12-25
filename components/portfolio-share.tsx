"use client"

import { useEffect, useState } from "react"
import { Copy, Check, ExternalLink, Globe, Lock, Loader2, Share2 } from "lucide-react"
import { publishPortfolio } from "@/app/actions/profile"
import { slugError, suggestSlug } from "@/lib/slug"

const font = "'Cabinet Grotesk', sans-serif"

interface PortfolioShareProps {
  slug: string | null
  isPublic: boolean
  displayName: string
  publicEntryCount: number
  onChange: (next: { slug: string; isPublic: boolean }) => void
}

export default function PortfolioShare({ slug, isPublic, displayName, publicEntryCount, onChange }: PortfolioShareProps) {
  const [draft, setDraft] = useState(slug ?? suggestSlug(displayName))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [origin, setOrigin] = useState("")

  useEffect(() => setOrigin(window.location.origin), [])
  useEffect(() => {
    if (slug) setDraft(slug)
  }, [slug])

  const cleanDraft = draft.trim().toLowerCase()
  const draftError = cleanDraft ? slugError(cleanDraft) : "Isi alamat dulu."
  const url = slug ? `${origin}/p/${slug}` : ""
  const slugChanged = cleanDraft !== (slug ?? "")

  const save = async (nextPublic: boolean) => {
    if (draftError) return setError(draftError)
    setSaving(true)
    setError(null)
    try {
      const result = await publishPortfolio({ slug: cleanDraft, isPublic: nextPublic })
      if (result.ok) onChange({ slug: result.slug, isPublic: result.isPublic })
      else setError(result.error)
    } catch {
      setError("Tidak bisa terhubung ke server.")
    } finally {
      setSaving(false)
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError("Tidak bisa menyalin otomatis. Salin link secara manual.")
    }
  }

  const share = async () => {
    try {
      await navigator.share({ title: `${displayName} · Skill Portfolio`, url })
    } catch {
      /* user cancelled */
    }
  }

  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function"
  const btn: React.CSSProperties = {
    fontFamily: font,
    fontSize: "12px",
    fontWeight: 700,
    borderRadius: "8px",
    padding: "8px 10px",
  }

  return (
    <section
      className="p-4 mb-5 rounded-xl"
      style={{ background: "#1C1C1C", border: `1px solid ${isPublic ? "#FF4D1C60" : "#2A2A2A"}` }}
    >
      <div className="flex items-center gap-2 mb-1">
        {isPublic ? <Globe className="w-4 h-4" color="#FF4D1C" /> : <Lock className="w-4 h-4" color="#888888" />}
        <h2 style={{ fontFamily: font, fontWeight: 700, fontSize: "14px", color: "#FAFAFA" }}>
          {isPublic ? "Portofolio publik" : "Bagikan portofolio"}
        </h2>
      </div>
      <p style={{ fontFamily: font, fontSize: "12px", color: "#888888", lineHeight: 1.45 }}>
        {isPublic
          ? "Siapa pun yang punya link bisa melihat nama, headline, bio, dan karya yang kamu tandai publik."
          : "Pilih alamat lalu publikasikan. Hanya karya yang kamu tandai publik yang akan tampil."}
      </p>

      <label className="block mt-3">
        <span className="sr-only">Alamat portofolio</span>
        <div className="flex items-center rounded-lg overflow-hidden" style={{ border: "1px solid #2A2A2A", background: "#0F0F0F" }}>
          <span className="pl-3 shrink-0" style={{ fontFamily: font, fontSize: "13px", color: "#999999" }}>
            /p/
          </span>
          <input
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
              setError(null)
            }}
            maxLength={40}
            placeholder="nama-kamu"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="flex-1 min-w-0 bg-transparent py-2.5 pr-3 outline-none"
            style={{ fontFamily: font, fontSize: "14px", color: "#FAFAFA" }}
          />
        </div>
      </label>
      {(error || (cleanDraft && draftError)) && (
        <p role="alert" className="mt-1.5" style={{ fontFamily: font, fontSize: "12px", color: "#FF6B6B" }}>
          {error ?? draftError}
        </p>
      )}

      {publicEntryCount === 0 && (
        <p className="mt-2" style={{ fontFamily: font, fontSize: "12px", color: "#FFD60A" }}>
          Belum ada karya yang ditandai publik. Halamanmu hanya akan menampilkan profil.
        </p>
      )}

      {isPublic && slug ? (
        <>
          {slugChanged && (
            <button
              onClick={() => save(true)}
              disabled={saving || !!draftError}
              className="mt-3 w-full flex items-center justify-center gap-2 disabled:opacity-50"
              style={{ ...btn, background: "#FF4D1C", color: "#FFFFFF" }}
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Simpan alamat baru
            </button>
          )}
          <p className="mt-3 break-all" style={{ fontFamily: font, fontSize: "12px", color: "#FF8C42" }}>
            {url}
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <button onClick={copy} className="flex items-center justify-center gap-1.5" style={{ ...btn, background: "#FF4D1C", color: "#FFFFFF" }}>
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Tersalin" : "Salin link"}
            </button>
            <a
              href={`/p/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5"
              style={{ ...btn, background: "#2A2A2A", color: "#FAFAFA" }}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Buka
            </a>
            {canShare ? (
              <button onClick={share} className="flex items-center justify-center gap-1.5" style={{ ...btn, background: "#2A2A2A", color: "#FAFAFA" }}>
                <Share2 className="w-3.5 h-3.5" />
                Bagikan
              </button>
            ) : (
              <span />
            )}
          </div>
          <button
            onClick={() => save(false)}
            disabled={saving}
            className="mt-3 w-full disabled:opacity-50"
            style={{ ...btn, color: "#888888", border: "1px solid #2A2A2A" }}
          >
            Jadikan privat lagi
          </button>
        </>
      ) : (
        <button
          onClick={() => save(true)}
          disabled={saving || !!draftError}
          className="mt-3 w-full flex items-center justify-center gap-2 disabled:opacity-50"
          style={{ ...btn, fontSize: "14px", padding: "11px", background: "#FF4D1C", color: "#FFFFFF" }}
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
          Publikasikan portofolio
        </button>
      )}
    </section>
  )
}
