"use client"

import { useId, useState } from "react"
import { Building2, Check, Loader2 } from "lucide-react"
import { joinCohort } from "@/app/actions/entitlements"
import { track } from "@/lib/analytics-client"
import { normalizeCohortCode } from "@/lib/billing"
import { formatDate } from "@/lib/jobs"
import type { MyAccess } from "@/app/actions/entitlements"

const font = "'Cabinet Grotesk', sans-serif"

/**
 * Campus / partner access code. The code is checked and the access granted
 * on the server (join_cohort in the database); nothing here can grant access.
 */
export default function CampusCode({
  signedIn,
  access,
  initialCode = "",
  onJoined,
}: {
  signedIn: boolean
  access: MyAccess
  initialCode?: string
  onJoined: () => void
}) {
  const [code, setCode] = useState(initialCode)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const inputId = useId()
  const cohort = access.cohorts[0]
  const campus = access.entitlements.find((e) => e.type === "campus_access" && e.currentStatus === "active")

  const submit = async () => {
    const normalized = normalizeCohortCode(code)
    if (!normalized || busy) {
      setMessage({ ok: false, text: "Kode berisi 6–24 huruf, angka, atau tanda hubung." })
      return
    }
    setBusy(true)
    setMessage(null)
    try {
      const res = await joinCohort(normalized)
      track("campus_invitation_used", { result: res.ok ? "ok" : "rejected" })
      if (res.ok) {
        track("cohort_joined", { cohort_id: res.cohortId })
        setMessage({ ok: true, text: res.alreadyMember ? `Kamu sudah terdaftar di ${res.cohortName}.` : `Berhasil bergabung dengan ${res.cohortName}.` })
        onJoined()
      } else setMessage({ ok: false, text: res.error })
    } catch {
      setMessage({ ok: false, text: "Tidak bisa terhubung ke server. Cek koneksi kamu." })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="p-4 rounded-xl" style={{ background: "#151515", border: "1px solid #262626" }} aria-labelledby={`${inputId}-h`}>
      <h3 id={`${inputId}-h`} className="flex items-center gap-2" style={{ fontFamily: font, fontWeight: 800, fontSize: "16px", color: "#FAFAFA" }}>
        <Building2 className="w-5 h-5" color="#FF8C42" aria-hidden /> Akses dari kampus
      </h3>
      {cohort && campus ? (
        <p className="mt-2 flex items-start gap-1.5" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#7BE0A0" }}>
          <Check className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={3} aria-hidden />
          {cohort.name}
          {cohort.institutionName ? ` · ${cohort.institutionName}` : ""}. Aktif sampai {campus.expiresAt ? formatDate(campus.expiresAt.slice(0, 10)) : "tanpa batas"}.
        </p>
      ) : !signedIn ? (
        <p className="mt-2" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#AAAAAA" }}>
          Punya kode dari kampus atau program karier? Masuk dengan akun FYP untuk memakainya.
        </p>
      ) : (
        <>
          <p className="mt-1 mb-3" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#AAAAAA" }}>
            Masukkan kode dari pusat karier atau program kampusmu.
          </p>
          <label htmlFor={inputId} className="sr-only">
            Kode kampus
          </label>
          <div className="flex gap-2">
            <input
              id={inputId}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 24))}
              placeholder="KODE-KAMPUS"
              autoCapitalize="characters"
              autoComplete="off"
              className="flex-1 min-w-0 h-11 px-3 rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
              style={{ background: "#1C1C1C", border: "1px solid #333333", color: "#FAFAFA", fontFamily: font, fontSize: "15px", letterSpacing: "0.04em" }}
            />
            <button
              onClick={submit}
              disabled={busy || !code.trim()}
              className="h-11 px-4 rounded-xl flex items-center gap-1.5 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
              style={{ background: "#FF4D1C", color: "#FFFFFF", fontFamily: font, fontWeight: 700 }}
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden />}
              Gunakan
            </button>
          </div>
        </>
      )}
      {message && (
        <p role={message.ok ? "status" : "alert"} className="mt-2" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.5, color: message.ok ? "#7BE0A0" : "#FF6B6B" }}>
          {message.text}
        </p>
      )}
      {signedIn && !access.available && !cohort && (
        <p className="mt-2" style={{ fontFamily: font, fontSize: "12px", color: "#777777" }}>
          Status akses belum bisa dimuat.
        </p>
      )}
    </section>
  )
}
