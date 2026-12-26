import { describe, test } from "node:test"
import assert from "node:assert/strict"
import { createBackStack, isGuardState, type BackStackEnv } from "@/lib/back-stack"

/** A fake browser: one page with history entries, async history.back(), and task queues. */
function fakeBrowser(initialEntries: unknown[] = [{ __NA: true, tree: "home" }]) {
  const entries: unknown[] = [...initialEntries]
  let index = entries.length - 1
  let exited = false
  let clock = 1000
  const listeners: ((state: unknown) => void)[] = []
  const microtasks: (() => void)[] = []
  const macrotasks: (() => void)[] = []
  let pendingBacks = 0
  const location = { href: "https://fyp.test/" }

  const goBack = () => {
    if (index === 0) {
      exited = true
      return
    }
    index--
    for (const listener of listeners) listener(entries[index])
  }
  const env: BackStackEnv = {
    history: {
      get state() {
        return entries[index]
      },
      pushState(data) {
        entries.splice(index + 1)
        entries.push(data)
        index++
      },
      back() {
        pendingBacks++
      },
    },
    location,
    addPopListener: (listener) => listeners.push(listener),
    defer: (fn) => microtasks.push(fn),
    later: (fn) => macrotasks.push(fn),
    now: () => clock,
  }
  const runMicrotasks = () => {
    while (microtasks.length) microtasks.shift()!()
  }
  /** Runs everything queued: microtasks first, then a pending history.back(), then macrotasks. */
  const settle = () => {
    for (let i = 0; i < 200; i++) {
      if (microtasks.length) microtasks.shift()!()
      else if (pendingBacks) {
        pendingBacks--
        goBack()
      } else if (macrotasks.length) macrotasks.shift()!()
      else return
    }
    throw new Error("did not settle")
  }
  return {
    env,
    location,
    settle,
    runMicrotasks,
    /** The person presses Back (gesture or browser button). */
    pressBack: () => {
      goBack()
      settle()
    },
    advance: (ms: number) => (clock += ms),
    get index() {
      return index
    },
    get length() {
      return entries.length
    },
    get state() {
      return entries[index]
    },
    get exited() {
      return exited
    },
  }
}

/** A layer whose close() removes it, like a React screen that unmounts. */
function layer(stack: ReturnType<typeof createBackStack>, name: string, closed: string[]) {
  let remove: () => void = () => {}
  remove = stack.register(() => {
    closed.push(name)
    remove()
  })
  return () => remove()
}

describe("back stack (phone Back gesture for in-app layers)", () => {
  test("opening a layer adds one guard that keeps the Next.js router state; closing it in the app removes it", () => {
    const browser = fakeBrowser()
    const stack = createBackStack(browser.env)
    const closed: string[] = []
    const close = layer(stack, "feed", closed)
    browser.settle()
    assert.equal(browser.index, 1)
    assert.ok(isGuardState(browser.state))
    assert.equal((browser.state as { __NA?: boolean }).__NA, true, "router state copied, so Next.js does not reload")

    close() // the screen's own Back button
    browser.settle()
    assert.equal(browser.index, 0)
    assert.deepEqual(closed, [], "our own history.back() is not treated as a Back press")
    assert.equal(stack.depth, 0)
  })

  test("Back closes only the top layer, and the guard returns while layers remain", () => {
    const browser = fakeBrowser()
    const stack = createBackStack(browser.env)
    const closed: string[] = []
    layer(stack, "feed", closed)
    layer(stack, "job", closed)
    browser.settle()
    assert.equal(browser.index, 1, "one guard, however many layers")

    browser.pressBack()
    assert.deepEqual(closed, ["job"])
    assert.equal(browser.index, 1, "guard pushed again: the next Back still stays in FYP")

    browser.pressBack()
    assert.deepEqual(closed, ["job", "feed"])
    assert.equal(browser.index, 0)
    assert.equal(browser.exited, false)

    browser.pressBack()
    assert.equal(browser.exited, true, "with nothing open, Back is left to the browser")
  })

  test("a layer that stays open after Back (a step back in a flow) gets its guard back", () => {
    const browser = fakeBrowser()
    const stack = createBackStack(browser.env)
    let step = 3
    stack.register(() => step--)
    browser.settle()
    browser.pressBack()
    browser.pressBack()
    assert.equal(step, 1)
    assert.equal(browser.index, 1)
    assert.equal(browser.exited, false)
  })

  test("swapping one layer for another in the same update keeps a single guard (no back and forth)", () => {
    const browser = fakeBrowser()
    const stack = createBackStack(browser.env)
    const closed: string[] = []
    const closeTarget = layer(stack, "target", closed)
    browser.settle()
    closeTarget()
    layer(stack, "feed", closed)
    browser.settle()
    assert.equal(browser.index, 1)
    assert.equal(browser.length, 2)
    browser.pressBack()
    assert.deepEqual(closed, ["feed"])
  })

  test("a quick reopen while our own Back is still in flight stays consistent", () => {
    const browser = fakeBrowser()
    const stack = createBackStack(browser.env)
    const closed: string[] = []
    const close = layer(stack, "feed", closed)
    browser.settle()
    close()
    // history.back() is requested, and a new layer opens before it lands.
    browser.runMicrotasks()
    layer(stack, "jobs", closed)
    browser.settle()
    assert.ok(isGuardState(browser.state), "still on a guard")
    assert.deepEqual(closed, [])
    browser.pressBack()
    assert.deepEqual(closed, ["jobs"])
    assert.equal(browser.exited, false)
  })

  test("after a reload on a stale guard with nothing open, the guard is dropped", () => {
    const browser = fakeBrowser([{ __NA: true }, { __NA: true, fypBack: true }])
    const stack = createBackStack(browser.env)
    browser.settle()
    assert.equal(stack.depth, 0)
    assert.equal(browser.index, 0)
    assert.equal(browser.exited, false)
  })

  test("never goes back after the page itself navigated away", () => {
    const browser = fakeBrowser()
    const stack = createBackStack(browser.env)
    const closed: string[] = []
    const close = layer(stack, "feed", closed)
    browser.settle()
    browser.location.href = "https://fyp.test/p/someone"
    close()
    browser.settle()
    assert.equal(browser.index, 1, "no history.back() on another page")
  })
})
