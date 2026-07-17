"use client"

import { useEffect } from "react"
import { useTheme } from "next-themes"

// The printed recipe sheet must stay ink-friendly (light background, dark
// text) no matter which theme is active on screen. next-themes writes the
// resolved theme to the `data-theme` attribute on <html> (see
// components/theme-provider.tsx, which mounts this hook) rather than a
// `dark` class, so this drops that attribute to "light" for the duration of
// printing — covering both the in-app print button and the browser's native
// Ctrl+P / File > Print — then restores whatever the resolved theme actually
// is once printing finishes.
export function usePrintLightTheme(): void {
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    const root = document.documentElement

    const handleBeforePrint = () => {
      root.setAttribute("data-theme", "light")
    }
    const handleAfterPrint = () => {
      root.setAttribute("data-theme", resolvedTheme ?? "light")
    }

    window.addEventListener("beforeprint", handleBeforePrint)
    window.addEventListener("afterprint", handleAfterPrint)
    return () => {
      window.removeEventListener("beforeprint", handleBeforePrint)
      window.removeEventListener("afterprint", handleAfterPrint)
    }
  }, [resolvedTheme])
}
