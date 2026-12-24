# FYP — Competition Demo Checklist

Pitching Festival Driving Change Series 8 · Universitas Trilogi · 27–28 January 2027
Live demo budget: **20–30 seconds** inside a 5-minute pitch.

The demo shows the core promise end to end: **Quest → Capstone → Skill Portfolio → public link**.
Everything below is real, persisted in Supabase, and works on the deployed site.

---

## 1. One-time setup

- [ ] Vercel → Settings → Environment Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Production + Preview), then redeploy
- [ ] Supabase → Authentication → Email: **Confirm email = off**
- [ ] Supabase → Authentication → Users: delete leftover test users (`fyp-rlstest-…`, `fyp-uitest-…@example.com`)
- [ ] Local machine on Node 22+ (`node -v`)
- [ ] `.env.local` contains `DEMO_EMAIL` and `DEMO_PASSWORD` (never commit this file)
- [ ] **Backup account** with a finished, published capstone (see §5)

## 2. Before every rehearsal and on the morning of the event

```powershell
npm run seed:demo
```

This (re)creates the demo state: profile published at `/p/rina-pratama`, Days 1–6 done, Day 7 capstone **not** yet submitted.

Then on the demo phone/laptop, on the **deployed** site:

- [ ] Sign in as the demo account
- [ ] Quest → Day 7 → **Kirim Karya** → fill all fields, pick skills, paste the evidence link → close the sheet with ✕ (the draft is kept on this device; do **not** submit)
- [ ] Open the sheet once more: fields are still filled and "Draf tersimpan otomatis" shows → close again
- [ ] Leave the app on the **Quest** tab with Day 7 expanded
- [ ] Second device (or incognito window) open on `/p/rina-pratama` — shows the profile and "Belum ada karya yang dipublikasikan"
- [ ] Phone: Do Not Disturb on, brightness up, screen timeout off; laptop on charger
- [ ] Venue Wi-Fi tested; phone hotspot ready as fallback

## 3. The 25-second demo

| Time | Action | Say |
|---|---|---|
| 0–4 s | Quest tab, Day 7 Capstone visible | "Setelah 6 hari belajar, user mengerjakan proyek nyata." |
| 4–10 s | **Kirim Karya** → (pre-filled) → **Kirim Karya** | "Karyanya dikirim, lengkap dengan link bukti." |
| 10–16 s | Profile → **Skill Portfolio** → toggle entry to **Tampil di portofolio publik** | "Masuk ke Skill Portfolio. User memilih apa yang dipublikasikan." |
| 16–25 s | Refresh `/p/rina-pratama` on the second screen → project appears → tap **Lihat karya** | "Ini yang dilihat recruiter — bukan XP, tapi karya nyata." |

## 4. If something breaks on stage

| Problem | Fallback |
|---|---|
| Network / Supabase slow | Switch to hotspot. If still down, open the **backup account's** public link (already published) |
| Submit shows an error | Draft is kept — tap **Kirim Karya** again once. If it fails twice, go to the backup link |
| Accidentally submitted during rehearsal | Run `npm run seed:demo` again, re-enter the draft |
| Everything down | Play the 25-second screen recording (record it after the final rehearsal) |

Have the backup link as a **QR code on the demo slide**.

## 5. Backup account (published capstone)

Use different values so it doesn't touch the live demo account:

```powershell
$env:DEMO_EMAIL="<backup email>"; $env:DEMO_PASSWORD="<backup password>"; $env:DEMO_SLUG="rina-pratama-portfolio"; $env:DEMO_EVIDENCE_URL="https://<real link to the work>"; npm run seed:demo -- --with-capstone
```

The evidence link must point to real work (GitHub repo, Tableau Public, Google Colab). Judges may click it.

## 6. Honest framing for Q&A

- Work is **self-submitted**; FYP records completion and submission dates but does not grade or verify it. The public page says so.
- XP, level and badges are computed from completed tasks — nothing is seeded except the demo account's progress, which this script creates through the normal app rules.
- Portfolios are private by default; only entries the user marks public, on a profile the user publishes, are visible. Public pages are `noindex`.
