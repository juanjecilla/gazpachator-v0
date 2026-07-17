import type { Metadata, Viewport } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"

// basePath the app is served under (empty in dev, "/gazpachator-v0" in prod).
// PWA asset URLs are absolute, so they must carry the basePath explicitly.
const basePath = process.env.NODE_ENV === "production" ? "/gazpachator-v0" : ""

export const metadata: Metadata = {
  title: "v0 App",
  description: "Created with v0",
  generator: "v0.dev",
  manifest: `${basePath}/manifest.webmanifest`,
  icons: {
    icon: [
      { url: `${basePath}/favicon.ico`, sizes: "any" },
      { url: `${basePath}/icons/favicon-32.png`, type: "image/png", sizes: "32x32" },
      { url: `${basePath}/icons/icon-192.png`, type: "image/png", sizes: "192x192" },
    ],
    apple: `${basePath}/icons/apple-touch-icon.png`,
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
