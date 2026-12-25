import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import LandingSplash from '@/components/landing-splash'
import { LOADER_IMAGES } from '@/components/logo-loader'
import LandingSplashController from '@/components/landing-splash-controller'

export const metadata: Metadata = {
  metadataBase: new URL('https://for-your-profession.vercel.app'),
  title: 'FYP — For Your Profession',
  description: 'Scroll Smarter, Learn Faster. FYP turns your social feed into professional development with career tracks, quests, and progress tracking.',
  generator: 'v0.app',
  applicationName: 'FYP',
  // "Add to Home Screen" on iPhone opens full screen, without Safari's toolbars.
  appleWebApp: { capable: true, title: 'FYP', statusBarStyle: 'black' },
  other: { 'apple-mobile-web-app-capable': 'yes' },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: '/apple-icon.png',
  },
  openGraph: {
    title: 'FYP — For Your Profession',
    description: 'Scroll Smarter, Learn Faster. Transform your feed into professional growth.',
    type: 'website',
    url: 'https://for-your-profession.vercel.app',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'FYP — Scroll Smarter, Learn Faster',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FYP — For Your Profession',
    description: 'Scroll Smarter, Learn Faster',
    images: ['/og-image.png'],
  },
}

export const viewport: Viewport = {
  themeColor: '#0A0A0A',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id">
      <head>
        {/* The first-paint splash needs the loader layers right away */}
        {Object.values(LOADER_IMAGES).map((src) => (
          <link key={src} rel="preload" as="image" href={src} />
        ))}
        <link
          href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@800,700,500,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">
        {/* Server-rendered landing splash - visible immediately on first paint */}
        <div id="landing-splash">
          <LandingSplash />
        </div>

        {/* Client-side controller that hides splash after hydration */}
        <LandingSplashController />

        {/* Main app content */}
        {children}

        <Analytics />
      </body>
    </html>
  )
}