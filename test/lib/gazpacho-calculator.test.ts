import { describe, it, expect } from "vitest"
import {
  GazpachoCalculator,
  CustomCalculationStrategy,
  deriveProportions,
} from "@/lib/gazpacho-calculator"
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

  describe("deriveProportions", () => {
    it("expresses each non-tomato ingredient as a percent of the tomato base", () => {
      const proportions = deriveProportions(baseIngredients)

      expect(proportions.tomato).toBeUndefined()
      expect(proportions.cucumber).toBeCloseTo(33.3, 1)
      expect(proportions.greenPepper).toBeCloseTo(16.7, 1)
      expect(proportions.garlic).toBeCloseTo(1.2, 1)
      expect(proportions.vinegar).toBeCloseTo(1.8, 1)
    })

    it("returns an empty map when there is no tomato base", () => {
      expect(deriveProportions([])).toEqual({})
      expect(deriveProportions([{ name: "tomato", amount: 0, unit: "g", ratio: 1000 }])).toEqual({})
    })

    it("round-trips through CustomCalculationStrategy", () => {
      const proportions = deriveProportions(baseIngredients)
      const rebuilt = new CustomCalculationStrategy().calculate(baseIngredients, proportions)

      rebuilt.forEach((ing, i) => expect(ing.amount).toBeCloseTo(baseIngredients[i].amount, 5))
    })
  })

  describe("CustomCalculationStrategy", () => {
    const strategy = new CustomCalculationStrategy()

    it("rebuilds amounts from the tomato base and given percentages", () => {
      const proportions = {
        cucumber: 50,
        greenPepper: 25,
        garlic: 1,
        salt: 0,
        oliveOil: 2,
        vinegar: 3,
      }
      const result = strategy.calculate(baseIngredients, proportions)

      expect(result[0].amount).toBe(1000) // tomato base untouched
      expect(result[1].amount).toBe(500) // cucumber 50% of 1000
      expect(result[2].amount).toBe(250) // greenPepper 25%
      expect(result[5].amount).toBe(0) // salt 0%
    })

    it("re-pins ratio to grams per 1000 g tomato so later scaling holds", () => {
      const result = strategy.calculate(baseIngredients, { cucumber: 40 })
      const cucumber = result.find((i) => i.name === "cucumber")!

      expect(cucumber.ratio).toBe(400)
      // Scaling the base then keeps the 40% relationship.
      const scaled = new GazpachoCalculator(result).adjustProportions(0, 2000)
      expect(scaled.find((i) => i.name === "cucumber")!.amount).toBe(800)
    })

    it("tracks a changed tomato base amount", () => {
      const withBig = baseIngredients.map((i) => (i.name === "tomato" ? { ...i, amount: 2000 } : i))
      const result = strategy.calculate(withBig, { cucumber: 30 })

      expect(result.find((i) => i.name === "cucumber")!.amount).toBe(600)
    })

    it("treats a missing percentage as zero", () => {
      const result = strategy.calculate(baseIngredients, {})

      result.filter((i) => i.name !== "tomato").forEach((i) => expect(i.amount).toBe(0))
    })

    it("keeps units and names untouched and does not mutate the input", () => {
      const result = strategy.calculate(baseIngredients, { cucumber: 10 })

      expect(result.map((i) => i.name)).toEqual(baseIngredients.map((i) => i.name))
      expect(result.map((i) => i.unit)).toEqual(baseIngredients.map((i) => i.unit))
      expect(baseIngredients[1].amount).toBe(333)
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
