import { describe, it, expect } from "vitest"
import { GazpachoCalculator } from "@/lib/gazpacho-calculator"
import type { Ingredient } from "@/contexts/gazpacho-context"

const baseIngredients: Ingredient[] = [
  { name: "tomato", amount: 1000, unit: "g", ratio: 1000 },
  { name: "cucumber", amount: 333, unit: "g", ratio: 333 },
  { name: "greenPepper", amount: 167, unit: "g", ratio: 167 },
  { name: "garlic", amount: 12, unit: "g", ratio: 12 },
  { name: "oliveOil", amount: 15, unit: "ml", ratio: 15 },
  { name: "salt", amount: 6, unit: "g", ratio: 6 },
  { name: "vinegar", amount: 18, unit: "ml", ratio: 18 },
]

describe("GazpachoCalculator", () => {
  describe("adjustProportions", () => {
    it("scales every ingredient when the base ingredient doubles", () => {
      const calculator = new GazpachoCalculator(baseIngredients)
      const result = calculator.adjustProportions(0, 2000)

      expect(result[0].amount).toBe(2000)
      expect(result[1].amount).toBeCloseTo(666, 0)
      expect(result[3].amount).toBeCloseTo(24, 5)
    })

    it("scales relative to the changed ingredient's ratio, not its current amount", () => {
      const calculator = new GazpachoCalculator(baseIngredients)
      const result = calculator.adjustProportions(3, 24) // garlic ratio 12 → factor 2

      expect(result[0].amount).toBe(2000)
      expect(result[3].amount).toBe(24)
    })

    it("keeps units and names untouched", () => {
      const calculator = new GazpachoCalculator(baseIngredients)
      const result = calculator.adjustProportions(0, 500)

      expect(result.map((i) => i.name)).toEqual(baseIngredients.map((i) => i.name))
      expect(result.map((i) => i.unit)).toEqual(baseIngredients.map((i) => i.unit))
    })

    it("does not mutate the input ingredients", () => {
      const calculator = new GazpachoCalculator(baseIngredients)
      calculator.adjustProportions(0, 2000)

      expect(baseIngredients[1].amount).toBe(333)
    })

    it("scales down below the base recipe", () => {
      const calculator = new GazpachoCalculator(baseIngredients)
      const result = calculator.adjustProportions(0, 500)

      expect(result[1].amount).toBeCloseTo(166.5, 1)
    })

    it("handles zero amount", () => {
      const calculator = new GazpachoCalculator(baseIngredients)
      const result = calculator.adjustProportions(0, 0)

      result.forEach((ing) => expect(ing.amount).toBe(0))
    })
  })

  describe("calculateVolume", () => {
    it("estimates volume of the default recipe in liters", () => {
      const calculator = new GazpachoCalculator(baseIngredients)
      const volume = calculator.calculateVolume(baseIngredients)

      expect(volume).toBeGreaterThan(1.4)
      expect(volume).toBeLessThan(1.7)
    })

    it("adds ml ingredients directly without density conversion", () => {
      const calculator = new GazpachoCalculator([])
      const onlyOil: Ingredient[] = [{ name: "oliveOil", amount: 500, unit: "ml", ratio: 15 }]

      expect(calculator.calculateVolume(onlyOil)).toBe(0.5)
    })

    it("converts grams using density", () => {
      const calculator = new GazpachoCalculator([])
      const onlySalt: Ingredient[] = [{ name: "salt", amount: 216, unit: "g", ratio: 6 }]

      expect(calculator.calculateVolume(onlySalt)).toBe(0.1)
    })

    it("falls back to density 1 for unknown ingredients", () => {
      const calculator = new GazpachoCalculator([])
      const unknown: Ingredient[] = [{ name: "mystery", amount: 1000, unit: "g", ratio: 1 }]

      expect(calculator.calculateVolume(unknown)).toBe(1)
    })

    it("returns 0 for an empty list", () => {
      const calculator = new GazpachoCalculator([])
      expect(calculator.calculateVolume([])).toBe(0)
    })
  })

  describe("exportRecipe", () => {
    it("renders an English recipe with header, lines, and volume", () => {
      const calculator = new GazpachoCalculator(baseIngredients)
      const text = calculator.exportRecipe(baseIngredients)

      expect(text).toContain("Gazpacho Recipe")
      expect(text).toContain("• 1000g tomato")
      expect(text).toMatch(/Volume: ~\d+(\.\d+)?L/)
    })

    it("renders a Spanish header for es", () => {
      const calculator = new GazpachoCalculator(baseIngredients)
      const text = calculator.exportRecipe(baseIngredients, "es")

      expect(text).toContain("Receta de Gazpacho")
    })

    it("rounds amounts to one decimal", () => {
      const calculator = new GazpachoCalculator(baseIngredients)
      const scaled = calculator.adjustProportions(0, 750)
      const text = calculator.exportRecipe(scaled)

      expect(text).toContain("• 750g tomato")
      expect(text).not.toMatch(/\d+\.\d{2,}g/)
    })
  })
})
