import { FullScreenLoader } from "@/components/logo-loader"

/**
 * Shown by the App Router while the route's bundle loads: the animated FYP
 * logo mark, same as the first-paint splash.
 */
export default function Loading() {
  return <FullScreenLoader />
}
