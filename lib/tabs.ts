/**
 * Bottom tabs. Older tabs are mapped to where their content lives now:
 * "quest" (the 7-day plan) is in Progres; "saved" (Tersimpan) opens from Profil.
 */
export type Tab = "feed" | "progress" | "profile"

export const TABS: readonly Tab[] = ["feed", "progress", "profile"]

export function migrateTab(value: unknown): Tab | null {
  if (value === "quest") return "progress"
  if (value === "saved") return "profile"
  return (TABS as readonly unknown[]).includes(value) ? (value as Tab) : null
}
