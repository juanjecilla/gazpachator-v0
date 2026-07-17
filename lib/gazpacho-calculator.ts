import type { Ingredient } from "@/contexts/gazpacho-context"

// Percentage of the tomato base each non-tomato ingredient represents, keyed by
// ingredient name. Tomato is always the 100% base and is therefore not stored
// here. Mirrors gazpachator-bolt's `CustomProportions`, adapted to v0's
// ingredient-array model: bolt keyed grams-per-kg, v0 keys percent-of-tomato so
// the editor can present "% of tomato" directly.
export type CustomProportions = { [ingredientName: string]: number }

// The base ingredient every proportion is measured against.
export const BASE_INGREDIENT = "tomato"

// Strategy pattern for different calculation methods
interface CalculationStrategy {
  adjustProportions(
    ingredients: Ingredient[],
    changedIndex: number,
    newAmount: number,
  ): Ingredient[]
}

// Derive the percentage-of-tomato proportions from a concrete ingredient array.
// The tomato entry is skipped (it is the implicit 100% base); every other
// ingredient's percent is `amount / tomatoAmount * 100`. Returns an empty map
// when there is no tomato base to measure against.
export function deriveProportions(ingredients: Ingredient[]): CustomProportions {
  const tomato = ingredients.find((ing) => ing.name === BASE_INGREDIENT)
  const tomatoAmount = tomato?.amount ?? 0
  const proportions: CustomProportions = {}
  if (tomatoAmount <= 0) return proportions

  for (const ing of ingredients) {
    if (ing.name === BASE_INGREDIENT) continue
    proportions[ing.name] = (ing.amount / tomatoAmount) * 100
  }
  return proportions
}

// Custom proportions strategy: rebuild every ingredient amount from the current
// tomato base and a set of percentages. Tomato stays fixed as the 100% base;
// each other ingredient's amount becomes `tomatoAmount * percent / 100`, and its
// `ratio` is re-pinned to the equivalent grams-per-1000g-of-tomato so the
// existing proportional scaling (see ProportionalStrategy) keeps honouring the
// edited proportions when any ingredient is later rescaled.
export class CustomCalculationStrategy {
  calculate(ingredients: Ingredient[], proportions: CustomProportions): Ingredient[] {
    const tomato = ingredients.find((ing) => ing.name === BASE_INGREDIENT)
    const tomatoAmount = tomato?.amount ?? 0

    return ingredients.map((ing) => {
      if (ing.name === BASE_INGREDIENT) return { ...ing }
      const percent = proportions[ing.name] ?? 0
      return {
        ...ing,
        amount: (tomatoAmount * percent) / 100,
        ratio: percent * 10, // grams per 1000 g tomato
      }
    })
  }
}

class ProportionalStrategy implements CalculationStrategy {
  adjustProportions(
    ingredients: Ingredient[],
    changedIndex: number,
    newAmount: number,
  ): Ingredient[] {
    const changedIngredient = ingredients[changedIndex]
    const scaleFactor = newAmount / changedIngredient.ratio

    return ingredients.map((ingredient, index) => ({
      ...ingredient,
      amount: index === changedIndex ? newAmount : ingredient.ratio * scaleFactor,
    }))
  }
}

export class GazpachoCalculator {
  private strategy: CalculationStrategy
  private ingredients: Ingredient[]

  constructor(
    ingredients: Ingredient[],
    strategy: CalculationStrategy = new ProportionalStrategy(),
  ) {
    this.ingredients = ingredients
    this.strategy = strategy
  }

  adjustProportions(changedIndex: number, newAmount: number): Ingredient[] {
    return this.strategy.adjustProportions(this.ingredients, changedIndex, newAmount)
  }

  calculateVolume(ingredients: Ingredient[]): number {
    // Approximate density calculations for volume estimation
    const densities: { [key: string]: number } = {
      tomato: 0.95, // g/ml
      cucumber: 0.96, // g/ml
      greenPepper: 0.92, // g/ml
      garlic: 1.05, // g/ml
      oliveOil: 0.92, // g/ml (already in ml, so density adjustment)
      salt: 2.16, // g/ml
      vinegar: 1.01, // g/ml (already in ml)
    }

    let totalVolumeML = 0

    ingredients.forEach((ingredient) => {
      const density = densities[ingredient.name] || 1
      if (ingredient.unit === "ml") {
        totalVolumeML += ingredient.amount
      } else {
        totalVolumeML += ingredient.amount / density
      }
    })

    return Math.round((totalVolumeML / 1000) * 100) / 100 // Convert to liters, round to 2 decimals
  }

  exportRecipe(ingredients: Ingredient[], language = "en"): string {
    const header = language === "es" ? "Receta de Gazpacho" : "Gazpacho Recipe"
    const ingredientsText = ingredients
      .map((ing) => `• ${Math.round(ing.amount * 10) / 10}${ing.unit} ${ing.name}`)
      .join("\n")

    return `${header}\n\n${ingredientsText}\n\nVolume: ~${this.calculateVolume(ingredients)}L`
  }
}
