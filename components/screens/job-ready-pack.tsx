"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Clock, Info } from "lucide-react"
import ScreenHeader from "@/components/screen-header"
import { DEMO_PAUSE_EVENT } from "@/hooks/use-demo-mode"
import { track } from "@/lib/analytics-client"
import { CHECKOUT_ENABLED, FREE_BENEFITS, JOB_READY_PACK, formatRupiah } from "@/lib/billing"
import { formatDate } from "@/lib/jobs"
import type { MyAccess } from "@/app/actions/entitlements"

const font = "'Cabinet Grotesk', sans-serif"
const label = { fontFamily: font, fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", color: "#999999" } as const

/**
 * FYP Job Ready Pack: what it would include, and an interest check on price.
 * There is no checkout and no payment (CHECKOUT_ENABLED is false); benefits
 * that are not built are shown as "Belum tersedia". Choosing a price records
 * an interest signal only and says so.
 */
export default function JobReadyPackScreen({ onBack, access }: { onBack: () => void; access: MyAccess }) {
  const pack = JOB_READY_PACK
  const [choice, setChoice] = useState<number | "none" | null>(null)
  const viewed = useRef(false)
  const active = access.entitlements.find((e) => e.currentStatus === "active" && (e.type === "job_ready_pack" || e.type === "campus_access"))

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: true }))
    if (!viewed.current) {
      viewed.current = true
      track("job_ready_pack_viewed", { package_id: pack.id })
    }
    return () => {
      window.dispatchEvent(new CustomEvent(DEMO_PAUSE_EVENT, { detail: false }))
    }
  }, [pack.id])

  const pick = (value: number | "none") => {
    setChoice(value)
    track("pricing_option_selected", { package_id: pack.id, price_option: value === "none" ? "none" : value })
  }

  return (
    <div className="h-full flex flex-col" style={{ background: "#0A0A0A" }}>
      <ScreenHeader title={pack.name} onBack={onBack} />
      <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-8">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, color: "#FFD60A", border: "1px solid rgba(255,214,10,0.45)" }}>
          <Clock className="w-3.5 h-3.5" aria-hidden /> Belum bisa dibeli
        </span>
        <p className="mt-3" style={{ fontFamily: font, fontSize: "15px", lineHeight: 1.55, color: "#DDDDDD" }}>
          Paket persiapan {pack.durationDays} hari untuk satu posisi target. Sekali bayar, tanpa langganan. Kami sedang menyiapkan isinya dan menguji harganya.
        </p>

        {active && (
          <p className="mt-3 p-3 rounded-xl" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#7BE0A0", background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.35)" }}>
            Kamu punya akses {active.type === "campus_access" ? "dari kampus" : "Job Ready Pack"} sampai {active.expiresAt ? formatDate(active.expiresAt.slice(0, 10)) : "tanpa batas"}. Fitur berbayar akan langsung terbuka untukmu saat sudah tersedia.
          </p>
        )}

        <h2 className="mt-6 mb-2" style={label}>
          SELALU GRATIS
        </h2>
        <ul className="flex flex-col gap-2">
          {FREE_BENEFITS.map((b) => (
            <li key={b.id} className="flex items-start gap-2" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.45, color: "#E5E5E5" }}>
              <Check className="w-4 h-4 shrink-0 mt-0.5" color="#22C55E" strokeWidth={3} aria-hidden /> {b.label}
            </li>
          ))}
        </ul>

        <h2 className="mt-6 mb-2" style={label}>
          ISI PAKET (SEDANG DISIAPKAN)
        </h2>
        <ul className="flex flex-col gap-2">
          {pack.benefits.map((b) => (
            <li key={b.id} className="flex items-start justify-between gap-3 p-3 rounded-xl" style={{ background: "#151515", border: "1px solid #262626" }}>
              <span style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.45, color: "#BBBBBB" }}>{b.label}</span>
              <span className="shrink-0" style={{ fontFamily: font, fontSize: "12px", fontWeight: 700, color: "#888888" }}>
                {b.available ? "Tersedia" : "Belum tersedia"}
              </span>
            </li>
          ))}
        </ul>

        {!CHECKOUT_ENABLED && (
          <section className="mt-6 p-4 rounded-xl" style={{ background: "#151515", border: "1px solid #262626" }} aria-labelledby="pack-price">
            <h2 id="pack-price" style={{ fontFamily: font, fontWeight: 800, fontSize: "16px", color: "#FAFAFA" }}>
              Bantu kami menentukan harga
            </h2>
            <p className="mt-1 mb-3" style={{ fontFamily: font, fontSize: "14px", lineHeight: 1.5, color: "#AAAAAA" }}>
              Kalau isinya seperti di atas, harga mana yang menurutmu wajar untuk {pack.durationDays} hari?
            </p>
            <div className="flex flex-col gap-2" role="radiogroup" aria-labelledby="pack-price">
              {[...pack.priceOptions, "none" as const].map((p) => {
                const selected = choice === p
                return (
                  <button
                    key={String(p)}
                    role="radio"
                    aria-checked={selected}
                    onClick={() => pick(p)}
                    className="h-11 px-4 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-[#FFD60A]"
                    style={{
                      fontFamily: font,
                      fontWeight: 700,
                      fontSize: "15px",
                      background: selected ? "rgba(255,77,28,0.14)" : "#1C1C1C",
                      color: "#FAFAFA",
                      border: `1px solid ${selected ? "#FF4D1C" : "#333333"}`,
                    }}
                  >
                    {p === "none" ? "Belum tertarik" : `${formatRupiah(p)} sekali bayar`}
                  </button>
                )
              })}
            </div>
            {choice !== null && (
              <p role="status" className="mt-3" style={{ fontFamily: font, fontSize: "13px", lineHeight: 1.5, color: "#7BE0A0" }}>
                Terima kasih, jawabanmu tercatat. Ini bukan pembelian dan tidak ada pembayaran apa pun.
              </p>
            )}
          </section>
        )}

        <p className="mt-4 flex items-start gap-1.5" style={{ fontFamily: font, fontSize: "12px", lineHeight: 1.5, color: "#999999" }}>
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden />
          Melihat lowongan dan melamar lewat FYP tetap gratis. Paket ini tidak menjamin panggilan interview atau diterima kerja.
        </p>
      </div>
    </div>
  )
}
