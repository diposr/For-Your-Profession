/**
 * The phone's Back gesture and the browser Back button for FYP's in-app layers.
 *
 * FYP is one page: an open Feed, a full-screen view (job detail, Tersimpan),
 * the setup flow or a sub-screen are React state, not URLs. Without help, Back
 * leaves the app instead of closing what is on top. People expect Back to take
 * them one step back and to close an overlay (NN/g, "User Control and
 * Freedom"; "Bottom Sheets").
 *
 * While at least one layer is open, one extra history entry (the guard) sits
 * on top of the page's own entry. Back pops it: the top layer closes, and the
 * guard comes back if layers remain. Closing a layer inside the app (its own
 * Back button) drops the guard once nothing is open, so history never fills up
 * with dead entries.
 *
 * Next.js keeps its router state in history.state. The guard copies that state,
 * so the router treats the guard as one of its own entries and never reloads.
 *
 * Pure module (the browser is passed in), so it can be tested without one.
 */

export interface BackStackEnv {
  history: { readonly state: unknown; pushState(data: unknown, unused: string): void; back(): void }
  location: { readonly href: string }
  addPopListener(listener: (state: unknown) => void): void
  /** Runs after the current task (a microtask), once React has applied a batch of layer changes. */
  defer(fn: () => void): void
  /** Runs after the UI has reacted to Back (a macrotask). */
  later(fn: () => void): void
  now(): number
}

export interface BackStack {
  /** Adds a layer on top. `close` runs when Back is used while it is the top layer. Returns the remover. */
  register(close: () => void): () => void
  readonly depth: number
}

export const GUARD_KEY = "fypBack"
/** Our own history.back() lands within this window; that popstate is not a Back press. */
const SELF_BACK_WINDOW_MS = 1500

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null
export const isGuardState = (state: unknown) => isRecord(state) && state[GUARD_KEY] === true

export function createBackStack(env: BackStackEnv): BackStack {
  const layers: { close: () => void }[] = []
  // Reloaded while a guard was on top: it is ours, and dropped below if nothing is open.
  let guarded = isGuardState(env.history.state)
  let guardHref = guarded ? env.location.href : ""
  let selfBackAt = 0
  let scheduled = false

  const sync = () => {
    scheduled = false
    if (layers.length > 0 && !guarded) {
      const state = env.history.state
      env.history.pushState({ ...(isRecord(state) ? state : {}), [GUARD_KEY]: true }, "")
      guarded = true
      guardHref = env.location.href
    } else if (layers.length === 0 && guarded) {
      guarded = false
      // Only while still on the page that pushed it (never after navigating to another page).
      if (env.location.href === guardHref) {
        selfBackAt = env.now() || 1
        env.history.back()
      }
    }
  }
  const schedule = () => {
    if (scheduled) return
    scheduled = true
    env.defer(sync)
  }

  env.addPopListener((state) => {
    if (selfBackAt && env.now() - selfBackAt < SELF_BACK_WINDOW_MS) {
      selfBackAt = 0
      return
    }
    if (isGuardState(state)) {
      // Forward onto a guard: it is the guard again, nothing to close.
      guarded = true
      guardHref = env.location.href
      return
    }
    if (!guarded) return
    guarded = false
    layers[layers.length - 1]?.close()
    // A close may keep its layer (one step back in a flow), so check again once the UI has updated.
    env.later(sync)
  })

  if (guarded) schedule()

  return {
    register(close) {
      const layer = { close }
      layers.push(layer)
      schedule()
      return () => {
        const index = layers.lastIndexOf(layer)
        if (index >= 0) layers.splice(index, 1)
        schedule()
      }
    },
    get depth() {
      return layers.length
    },
  }
}

/** The real browser. */
export function browserBackStackEnv(): BackStackEnv {
  return {
    history: window.history,
    location: window.location,
    addPopListener: (listener) => window.addEventListener("popstate", (event) => listener(event.state)),
    defer: (fn) => queueMicrotask(fn),
    later: (fn) => window.setTimeout(fn, 0),
    now: () => Date.now(),
  }
}
