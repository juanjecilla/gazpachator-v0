import type { Metadata, Viewport } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"

// basePath the app is served under (empty in dev, "/gazpachator-v0" in prod).
// PWA asset URLs are absolute, so they must carry the basePath explicitly.
const basePath = process.env.NODE_ENV === "production" ? "/gazpachator-v0" : ""

// Canonical production origin. Hardcoded (rather than derived from basePath)
// because OG/Twitter tags describe the public, deployed site regardless of
// which environment generated the HTML — social crawlers only ever see the
// production build. metadataBase resolves every relative url below against it
// so og:image etc. always carry the /gazpachator-v0 prefix.
const siteUrl = "https://juanjecilla.github.io/gazpachator-v0"
const title = "Gazpachator — Juanje's Gazpacho Calculator"
const description =
  "Scale Juanje's traditional Andalusian gazpacho recipe to any batch size. Adjust ingredients proportionally, save custom ratios, and export or print your own recipe."

// Emoji favicon: a tiny inline SVG data URI, no extra asset file needed.
// Complements (doesn't replace) the PNG/ICO favicon chain used for PWA
// install icons — modern browsers that support SVG favicons prefer this one
// for the browser tab, older browsers/platforms fall back to the icons below.
const emojiFavicon =
  "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🍅</text></svg>"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  generator: "v0.dev",
  manifest: `${basePath}/manifest.webmanifest`,
  icons: {
    icon: [
      { url: emojiFavicon, type: "image/svg+xml" },
      { url: `${basePath}/favicon.ico`, sizes: "any" },
      { url: `${basePath}/icons/favicon-32.png`, type: "image/png", sizes: "32x32" },
      { url: `${basePath}/icons/icon-192.png`, type: "image/png", sizes: "192x192" },
    ],
    apple: `${basePath}/icons/apple-touch-icon.png`,
  },
  openGraph: {
    title,
    description,
    type: "website",
    url: siteUrl,
    siteName: "Gazpachator",
    locale: "en_US",
    images: [
      {
        // Relative to metadataBase, which already carries the /gazpachator-v0
        // prefix — do NOT repeat basePath here or the prefix gets doubled.
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Gazpachator — a golden gazpacho calculator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-image.png"],
  },
}

export const viewport: Viewport = {
  themeColor: "#d97706",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        {/* Next.js static export bootstraps via inline scripts and this layout
            injects an inline font <style>, so script-src/style-src need
            'unsafe-inline' — the rest matches the siblings' policy. Production
            only: `next dev` additionally needs 'unsafe-eval' (webpack/react
            refresh), which this policy would block. */}
        {process.env.NODE_ENV === "production" && (
          <meta
            httpEquiv="Content-Security-Policy"
            content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; manifest-src 'self'; worker-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
          />
        )}
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>{children}</body>
    </html>
  )
}
