import { describe, it, expect, afterEach } from "vitest"
import { renderHook, act, cleanup } from "@testing-library/react"
import type { ReactNode } from "react"
import { useTheme } from "next-themes"
import { ThemeProvider } from "@/components/theme-provider"
import { usePrintLightTheme } from "@/hooks/use-print-light-theme"

const wrapper = ({ children }: { children: ReactNode }) => <ThemeProvider>{children}</ThemeProvider>

// Exercises the hook together with next-themes' own `useTheme`, so the test
// can drive the resolved theme the same way the app does and assert against
// the `data-theme` attribute the hook reads and writes.
function useHarness() {
  usePrintLightTheme()
  return useTheme()
}

afterEach(() => {
  cleanup()
  document.documentElement.removeAttribute("data-theme")
})

describe("usePrintLightTheme", () => {
  it("drops the data-theme attribute to light for the duration of printing, then restores it", () => {
    const { result } = renderHook(() => useHarness(), { wrapper })

    act(() => {
      result.current.setTheme("dark")
    })
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark")

    act(() => {
      window.dispatchEvent(new Event("beforeprint"))
    })
    expect(document.documentElement.getAttribute("data-theme")).toBe("light")

    act(() => {
      window.dispatchEvent(new Event("afterprint"))
    })
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark")
  })

  it("leaves the data-theme attribute as light after printing when the resolved theme is already light", () => {
    const { result } = renderHook(() => useHarness(), { wrapper })

    act(() => {
      result.current.setTheme("light")
    })

    act(() => {
      window.dispatchEvent(new Event("beforeprint"))
      window.dispatchEvent(new Event("afterprint"))
    })
    expect(document.documentElement.getAttribute("data-theme")).toBe("light")
  })
})
