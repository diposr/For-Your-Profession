/**
 * Bottom tabs. "quest" was a tab before the job-first redesign; its content
 * (the 7-day plan) now lives in Progres, so a stored "quest" opens Progres.
 */
export type Tab = "feed" | "saved" | "progress" | "profile"

export const TABS: readonly Tab[] = ["feed", "saved", "progress", "profile"]

export function migrateTab(value: unknown): Tab | null {
  if (value === "quest") return "progress"
  return (TABS as readonly unknown[]).includes(value) ? (value as Tab) : null
}
