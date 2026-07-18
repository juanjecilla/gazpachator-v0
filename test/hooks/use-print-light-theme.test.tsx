import { describe, it, expect, afterEach } from "vitest"
import { renderHook, act, cleanup } from "@testing-library/react"
import type { ReactNode } from "react"
import { useTheme } from "next-themes"
import { ThemeProvider } from "@/components/theme-provider"
import { usePrintLightTheme } from "@/hooks/use-print-light-theme"

const wrapper = ({ children }: { children: ReactNode }) => <ThemeProvider>{children}</ThemeProvider>

// Exercises the hook together with next-themes' own `useTheme`, so the test
// can drive the resolved theme the same way the app does and assert against
// the `dark` class the hook reads and writes on <html>.
function useHarness() {
  usePrintLightTheme()
  return useTheme()
}

afterEach(() => {
  cleanup()
  document.documentElement.classList.remove("dark")
})

describe("usePrintLightTheme", () => {
  it("drops the dark class for the duration of printing, then restores it", () => {
    const { result } = renderHook(() => useHarness(), { wrapper })

    act(() => {
      result.current.setTheme("dark")
    })
    expect(document.documentElement.classList.contains("dark")).toBe(true)

    act(() => {
      window.dispatchEvent(new Event("beforeprint"))
    })
    expect(document.documentElement.classList.contains("dark")).toBe(false)

    act(() => {
      window.dispatchEvent(new Event("afterprint"))
    })
    expect(document.documentElement.classList.contains("dark")).toBe(true)
  })

  it("leaves the dark class off after printing when the resolved theme is already light", () => {
    const { result } = renderHook(() => useHarness(), { wrapper })

    act(() => {
      result.current.setTheme("light")
    })

    act(() => {
      window.dispatchEvent(new Event("beforeprint"))
      window.dispatchEvent(new Event("afterprint"))
    })
    expect(document.documentElement.classList.contains("dark")).toBe(false)
  })
})
