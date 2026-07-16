import type { Ingredient } from "@/contexts/gazpacho-context"

// Strategy pattern for different calculation methods
interface CalculationStrategy {
  adjustProportions(
    ingredients: Ingredient[],
    changedIndex: number,
    newAmount: number,
  ): Ingredient[]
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
