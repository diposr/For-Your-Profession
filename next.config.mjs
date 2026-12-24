import { fileURLToPath } from 'node:url'
import path from 'node:path'

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Pin the workspace root: a stray lockfile in a parent folder otherwise makes
  // Turbopack resolve modules (e.g. tailwindcss) from the wrong directory.
  turbopack: {
    root: path.dirname(fileURLToPath(import.meta.url)),
  },
}

export default nextConfig
