"use client"

import { useEffect } from "react"
import { useTheme } from "next-themes"

// The printed recipe sheet must stay ink-friendly (light background, dark
// text) no matter which theme is active on screen. next-themes writes the
// resolved theme as a `dark` class on <html> (see components/theme-provider.tsx,
// which mounts this hook, and its `attribute="class"` prop), so this drops
// that class for the duration of printing — covering both the in-app print
// button and the browser's native Ctrl+P / File > Print — then restores it
// once printing finishes if the resolved theme is actually dark.
export function usePrintLightTheme(): void {
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    const root = document.documentElement

    const handleBeforePrint = () => {
      root.classList.remove("dark")
    }
    const handleAfterPrint = () => {
      root.classList.toggle("dark", resolvedTheme === "dark")
    }

    window.addEventListener("beforeprint", handleBeforePrint)
    window.addEventListener("afterprint", handleAfterPrint)
    return () => {
      window.removeEventListener("beforeprint", handleBeforePrint)
      window.removeEventListener("afterprint", handleAfterPrint)
    }
  }, [resolvedTheme])
}
