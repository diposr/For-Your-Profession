#!/usr/bin/env node

/**
 * Generate OG Image for FYP
 * 1200×630 PNG: dark background, the FYP wordmark logo, tagline, accent line.
 * Uses public/logo-wordmark-light.png, so re-run this after changing the logo:
 *   node scripts/generate-og-image.mjs
 */

import sharp from 'sharp'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const LOGO_PATH = path.join(__dirname, '../public/logo-wordmark-light.png')
const OUTPUT_PATH = path.join(__dirname, '../public/og-image.png')
const WIDTH = 1200
const HEIGHT = 630
const BG_COLOR = '#0A0A0A'
const ACCENT_COLOR = '#FF4D1C'
const SUBTEXT_COLOR = '#BBBBBB'
const LOGO_HEIGHT = 260

async function generateOGImage() {
  console.log('Generating OG image...')

  const logo = await sharp(LOGO_PATH).resize({ height: LOGO_HEIGHT }).toBuffer()
  const { width: logoWidth } = await sharp(logo).metadata()

  const background = `
    <svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="glow" cx="20%" cy="15%" r="70%">
          <stop offset="0%" stop-color="${ACCENT_COLOR}" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="${ACCENT_COLOR}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="${WIDTH}" height="${HEIGHT}" fill="${BG_COLOR}"/>
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow)"/>
      <text x="${WIDTH / 2}" y="470" text-anchor="middle" fill="${SUBTEXT_COLOR}"
        font-family="Inter, 'Segoe UI', Arial, sans-serif" font-weight="600" font-size="38">
        Scroll Smarter, Learn Faster
      </text>
      <rect x="${WIDTH / 2 - 50}" y="505" width="100" height="5" fill="${ACCENT_COLOR}" rx="2.5"/>
    </svg>
  `

  await sharp(Buffer.from(background))
    .composite([{ input: logo, top: 120, left: Math.round((WIDTH - logoWidth) / 2) }])
    .png()
    .toFile(OUTPUT_PATH)

  const stats = fs.statSync(OUTPUT_PATH)
  console.log(`✓ OG image generated: ${OUTPUT_PATH} (${(stats.size / 1024).toFixed(1)} KB)`)
}

generateOGImage().catch((error) => {
  console.error('Error generating OG image:', error)
  process.exit(1)
})
