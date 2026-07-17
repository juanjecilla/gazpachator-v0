import { describe, it, expect, beforeEach } from "vitest"
import { renderHook, act } from "@testing-library/react"
import type { ReactNode } from "react"
import { GazpachoProvider, useGazpacho } from "@/contexts/gazpacho-context"
import type { TranslationKey } from "@/lib/translations"

const wrapper = ({ children }: { children: ReactNode }) => (
  <GazpachoProvider>{children}</GazpachoProvider>
)

describe("GazpachoContext", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it("provides the default recipe", () => {
    const { result } = renderHook(() => useGazpacho(), { wrapper })

    expect(result.current.state.ingredients).toHaveLength(7)
    expect(result.current.state.currentRatioName).toBe("Juanje's Original")
  })

  it("UPDATE_INGREDIENT rescales the whole recipe", () => {
    const { result } = renderHook(() => useGazpacho(), { wrapper })

    act(() => {
      result.current.dispatch({ type: "UPDATE_INGREDIENT", index: 0, amount: 2000 })
    })

    expect(result.current.state.ingredients[0].amount).toBe(2000)
    expect(result.current.state.ingredients[1].amount).toBeCloseTo(666, 0)
    expect(result.current.state.totalVolume).toBeGreaterThan(2)
  })

  it("SET_CUSTOM_RATIO stores and activates a new ratio", () => {
    const { result } = renderHook(() => useGazpacho(), { wrapper })
    const custom = result.current.state.ingredients.map((ing) => ({ ...ing, ratio: ing.ratio * 2 }))

    act(() => {
      result.current.dispatch({ type: "SET_CUSTOM_RATIO", name: "Double", ingredients: custom })
    })

    expect(result.current.state.currentRatioName).toBe("Double")
    expect(Object.keys(result.current.state.customRatios)).toContain("Double")
  })

  it("INCREMENT_MADE_IT bumps the counter once and then gates further taps", () => {
    const { result } = renderHook(() => useGazpacho(), { wrapper })

    act(() => {
      result.current.dispatch({ type: "INCREMENT_MADE_IT" })
    })

    expect(result.current.state.madeItCount).toBe(1)
    expect(result.current.state.hasMadeIt).toBe(true)

    // Second tap is a no-op — one increment per visitor.
    act(() => {
      result.current.dispatch({ type: "INCREMENT_MADE_IT" })
    })

    expect(result.current.state.madeItCount).toBe(1)
  })

  it("keeps the counter gated across reloads via the persisted user-made-it flag", () => {
    localStorage.setItem("user-made-it", "true")
    localStorage.setItem("gazpacho-calculator-state", JSON.stringify({ madeItCount: 9 }))

    const { result } = renderHook(() => useGazpacho(), { wrapper })

    expect(result.current.state.hasMadeIt).toBe(true)

    act(() => {
      result.current.dispatch({ type: "INCREMENT_MADE_IT" })
    })

    expect(result.current.state.madeItCount).toBe(9)
  })

  it("SET_LANGUAGE switches translations", () => {
    const { result } = renderHook(() => useGazpacho(), { wrapper })

    act(() => {
      result.current.dispatch({ type: "SET_LANGUAGE", language: "es" })
    })

    expect(result.current.state.language).toBe("es")
    expect(result.current.t("tomato")).toBe("Tomate")
  })

  it("LOAD_RATIO activates a stored ratio and recalculates volume", () => {
    const { result } = renderHook(() => useGazpacho(), { wrapper })
    const custom = result.current.state.ingredients.map((ing) => ({
      ...ing,
      amount: ing.amount * 2,
      ratio: ing.ratio * 2,
    }))

    act(() => {
      result.current.dispatch({ type: "SET_CUSTOM_RATIO", name: "Double", ingredients: custom })
      result.current.dispatch({ type: "LOAD_RATIO", name: "Juanje's Original" })
    })

    expect(result.current.state.currentRatioName).toBe("Juanje's Original")
    expect(result.current.state.ingredients[0].amount).toBe(1000)
  })

  it("LOAD_RATIO ignores unknown ratio names", () => {
    const { result } = renderHook(() => useGazpacho(), { wrapper })

    act(() => {
      result.current.dispatch({ type: "LOAD_RATIO", name: "Nope" })
    })

    expect(result.current.state.currentRatioName).toBe("Juanje's Original")
  })

  it("restores saved state from localStorage on mount", () => {
    localStorage.setItem(
      "gazpacho-calculator-state",
      JSON.stringify({ madeItCount: 42, language: "fr" }),
    )

    const { result } = renderHook(() => useGazpacho(), { wrapper })

    expect(result.current.state.madeItCount).toBe(42)
    expect(result.current.state.language).toBe("fr")
  })

  it("t falls back to the key for unknown translations", () => {
    const { result } = renderHook(() => useGazpacho(), { wrapper })

    expect(result.current.t("nonexistent-key" as TranslationKey)).toBe("nonexistent-key")
  })

  it("useGazpacho throws outside the provider", () => {
    expect(() => renderHook(() => useGazpacho())).toThrow(
      "useGazpacho must be used within a GazpachoProvider",
    )
  })

  it("persists state to localStorage on change", () => {
    const { result } = renderHook(() => useGazpacho(), { wrapper })

    act(() => {
      result.current.dispatch({ type: "INCREMENT_MADE_IT" })
    })

    const saved = JSON.parse(localStorage.getItem("gazpacho-calculator-state") ?? "{}")
    expect(saved.madeItCount).toBe(1)
  })
})
