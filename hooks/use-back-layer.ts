"use client"

import { useEffect, useRef } from "react"
import { browserBackStackEnv, createBackStack, type BackStack } from "@/lib/back-stack"

let stack: BackStack | null = null
const backStack = () => (stack ??= createBackStack(browserBackStackEnv()))

/**
 * While `open`, the phone's Back gesture or the browser Back button calls
 * `onBack` (close this layer, or go one step back) instead of leaving FYP.
 * Layers stack in the order they open; Back always goes to the top one.
 * See lib/back-stack.ts.
 */
export function useBackLayer(open: boolean, onBack: () => void) {
  const onBackRef = useRef(onBack)
  useEffect(() => {
    onBackRef.current = onBack
  })
  useEffect(() => {
    if (!open) return
    return backStack().register(() => onBackRef.current())
  }, [open])
}

/** One layer per element, for stacks rendered as lists (the full-screen views). */
export function BackLayer({ onBack }: { onBack: () => void }) {
  useBackLayer(true, onBack)
  return null
}
