"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider, type ThemeProviderProps } from "next-themes"
import { usePrintLightTheme } from "@/hooks/use-print-light-theme"

// Renders nothing — just runs the beforeprint/afterprint guard for as long as
// the theme provider is mounted, so every page gets ink-friendly printing for
// free without having to know about it.
function PrintThemeGuard() {
  usePrintLightTheme()
  return null
}

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider attribute="class" {...props}>
      <PrintThemeGuard />
      {children}
    </NextThemesProvider>
  )
}
