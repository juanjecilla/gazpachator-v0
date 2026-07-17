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

  describe("recipe history", () => {
    it("starts with no saved recipes or favorites", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      expect(result.current.state.savedRecipes).toEqual([])
      expect(result.current.state.favoriteIds).toEqual([])
    })

    it("SAVE_RECIPE snapshots the current recipe newest-first with an id and timestamp", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      act(() => {
        result.current.dispatch({ type: "SAVE_RECIPE", name: "First", notes: "keep it cold" })
      })
      act(() => {
        result.current.dispatch({ type: "SAVE_RECIPE", name: "Second" })
      })

      const { savedRecipes } = result.current.state
      expect(savedRecipes).toHaveLength(2)
      expect(savedRecipes[0].name).toBe("Second")
      expect(savedRecipes[1].name).toBe("First")
      expect(savedRecipes[1].notes).toBe("keep it cold")
      expect(savedRecipes[1].currentRatioName).toBe("Juanje's Original")
      expect(typeof savedRecipes[0].id).toBe("string")
      expect(savedRecipes[0].id).not.toBe(savedRecipes[1].id)
      expect(() => new Date(savedRecipes[0].createdAt).toISOString()).not.toThrow()
      expect(savedRecipes[0].ingredients).toHaveLength(7)
    })

    it("SAVE_RECIPE omits notes when none are given", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      act(() => {
        result.current.dispatch({ type: "SAVE_RECIPE", name: "Plain" })
      })

      expect(result.current.state.savedRecipes[0].notes).toBeUndefined()
    })

    it("SAVE_RECIPE captures a snapshot that later edits do not mutate", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      act(() => {
        result.current.dispatch({ type: "SAVE_RECIPE", name: "Snapshot" })
      })
      act(() => {
        result.current.dispatch({ type: "UPDATE_INGREDIENT", index: 0, amount: 5000 })
      })

      expect(result.current.state.savedRecipes[0].ingredients[0].amount).toBe(1000)
    })

    it("LOAD_SAVED restores the saved ingredients and recomputes volume", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      act(() => {
        result.current.dispatch({ type: "UPDATE_INGREDIENT", index: 0, amount: 2000 })
        result.current.dispatch({ type: "SAVE_RECIPE", name: "Big batch" })
      })
      const savedVolume = result.current.state.totalVolume
      const id = result.current.state.savedRecipes[0].id

      // Change the recipe, then load the snapshot back.
      act(() => {
        result.current.dispatch({ type: "UPDATE_INGREDIENT", index: 0, amount: 500 })
      })
      expect(result.current.state.ingredients[0].amount).toBe(500)

      act(() => {
        result.current.dispatch({ type: "LOAD_SAVED", id })
      })

      expect(result.current.state.ingredients[0].amount).toBe(2000)
      expect(result.current.state.totalVolume).toBe(savedVolume)
    })

    it("LOAD_SAVED ignores an unknown id", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      act(() => {
        result.current.dispatch({ type: "LOAD_SAVED", id: "nope" })
      })

      expect(result.current.state.ingredients[0].amount).toBe(1000)
    })

    it("DELETE_SAVED removes the recipe and drops it from favorites", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      act(() => {
        result.current.dispatch({ type: "SAVE_RECIPE", name: "Doomed" })
      })
      const id = result.current.state.savedRecipes[0].id

      act(() => {
        result.current.dispatch({ type: "TOGGLE_FAVORITE", id })
      })
      expect(result.current.state.favoriteIds).toContain(id)

      act(() => {
        result.current.dispatch({ type: "DELETE_SAVED", id })
      })

      expect(result.current.state.savedRecipes).toHaveLength(0)
      expect(result.current.state.favoriteIds).not.toContain(id)
    })

    it("TOGGLE_FAVORITE adds then removes the id", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      act(() => {
        result.current.dispatch({ type: "SAVE_RECIPE", name: "Star me" })
      })
      const id = result.current.state.savedRecipes[0].id

      act(() => {
        result.current.dispatch({ type: "TOGGLE_FAVORITE", id })
      })
      expect(result.current.state.favoriteIds).toEqual([id])

      act(() => {
        result.current.dispatch({ type: "TOGGLE_FAVORITE", id })
      })
      expect(result.current.state.favoriteIds).toEqual([])
    })

    it("persists saved recipes and favorites through localStorage", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      act(() => {
        result.current.dispatch({ type: "SAVE_RECIPE", name: "Persisted" })
      })
      const id = result.current.state.savedRecipes[0].id
      act(() => {
        result.current.dispatch({ type: "TOGGLE_FAVORITE", id })
      })

      const saved = JSON.parse(localStorage.getItem("gazpacho-calculator-state") ?? "{}")
      expect(saved.savedRecipes).toHaveLength(1)
      expect(saved.savedRecipes[0].name).toBe("Persisted")
      expect(saved.favoriteIds).toEqual([id])
    })
  })

  describe("custom proportions", () => {
    it("starts out of custom mode with proportions derived from the default recipe", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      expect(result.current.state.isCustomMode).toBe(false)
      expect(result.current.state.customProportions.cucumber).toBeCloseTo(33.3, 1)
      expect(result.current.state.customProportions.tomato).toBeUndefined()
    })

    it("TOGGLE_CUSTOM_MODE flips the flag and seeds proportions from the live recipe", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      act(() => {
        result.current.dispatch({ type: "UPDATE_INGREDIENT", index: 0, amount: 2000 })
        result.current.dispatch({ type: "TOGGLE_CUSTOM_MODE" })
      })

      expect(result.current.state.isCustomMode).toBe(true)
      // Percentages are base-relative, so they are unchanged by rescaling.
      expect(result.current.state.customProportions.cucumber).toBeCloseTo(33.3, 1)

      act(() => {
        result.current.dispatch({ type: "TOGGLE_CUSTOM_MODE" })
      })
      expect(result.current.state.isCustomMode).toBe(false)
    })

    it("SET_CUSTOM_PROPORTIONS live-recomputes amounts and enables custom mode", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      act(() => {
        result.current.dispatch({
          type: "SET_CUSTOM_PROPORTIONS",
          proportions: { ...result.current.state.customProportions, cucumber: 50 },
        })
      })

      expect(result.current.state.isCustomMode).toBe(true)
      const cucumber = result.current.state.ingredients.find((i) => i.name === "cucumber")!
      expect(cucumber.amount).toBe(500) // 50% of the 1000 g tomato base
      expect(result.current.state.customProportions.cucumber).toBe(50)
    })

    it("RESET_PROPORTIONS restores the default percentages", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      act(() => {
        result.current.dispatch({
          type: "SET_CUSTOM_PROPORTIONS",
          proportions: { ...result.current.state.customProportions, cucumber: 80 },
        })
      })
      expect(result.current.state.ingredients.find((i) => i.name === "cucumber")!.amount).toBe(800)

      act(() => {
        result.current.dispatch({ type: "RESET_PROPORTIONS" })
      })

      expect(result.current.state.customProportions.cucumber).toBeCloseTo(33.3, 1)
      expect(
        result.current.state.ingredients.find((i) => i.name === "cucumber")!.amount,
      ).toBeCloseTo(333, 0)
    })

    it("a named ratio saved with custom proportions restores them on load", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      // Edit proportions, then capture them as a named ratio.
      act(() => {
        result.current.dispatch({
          type: "SET_CUSTOM_PROPORTIONS",
          proportions: { ...result.current.state.customProportions, cucumber: 60 },
        })
      })
      const captured = result.current.state.ingredients.map((ing) => ({
        ...ing,
        ratio: ing.amount,
      }))
      act(() => {
        result.current.dispatch({
          type: "SET_CUSTOM_RATIO",
          name: "Cucumber Heavy",
          ingredients: captured,
        })
      })

      // Switch away, then reload the named ratio.
      act(() => {
        result.current.dispatch({ type: "LOAD_RATIO", name: "Juanje's Original" })
      })
      expect(result.current.state.customProportions.cucumber).toBeCloseTo(33.3, 1)

      act(() => {
        result.current.dispatch({ type: "LOAD_RATIO", name: "Cucumber Heavy" })
      })
      expect(result.current.state.customProportions.cucumber).toBeCloseTo(60, 1)
    })

    it("persists customProportions and isCustomMode through localStorage", () => {
      const { result } = renderHook(() => useGazpacho(), { wrapper })

      act(() => {
        result.current.dispatch({
          type: "SET_CUSTOM_PROPORTIONS",
          proportions: { ...result.current.state.customProportions, cucumber: 45 },
        })
      })

      const saved = JSON.parse(localStorage.getItem("gazpacho-calculator-state") ?? "{}")
      expect(saved.isCustomMode).toBe(true)
      expect(saved.customProportions.cucumber).toBe(45)
    })
  })
})
