/**
 * Unsent Capstone drafts, kept on this device so closing the sheet (or a
 * dropped connection) never loses work. Cleared on successful submit and on
 * sign-out, so a shared device doesn't leak one account's draft to another.
 */
const PREFIX = "fyp-capstone-draft:"

export function loadDraft<T>(careerTrack: string): Partial<T> | null {
  try {
    const raw = localStorage.getItem(PREFIX + careerTrack)
    const parsed: unknown = raw ? JSON.parse(raw) : null
    return parsed && typeof parsed === "object" ? (parsed as Partial<T>) : null
  } catch {
    return null
  }
}

export function saveDraft(careerTrack: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + careerTrack, JSON.stringify(value))
  } catch {
    /* storage full or disabled — drafts are best-effort */
  }
}

export function clearDraft(careerTrack: string) {
  try {
    localStorage.removeItem(PREFIX + careerTrack)
  } catch {}
}

export function clearAllDrafts() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k))
  } catch {}
}
