"use client"

import { useGazpacho } from "@/contexts/gazpacho-context"
import type { TranslationKey } from "@/lib/translations"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function IngredientEditor() {
  const { state, dispatch, t } = useGazpacho()

  const handleAmountChange = (index: number, value: string) => {
    // Allow empty string to clear the field
    if (value === "") {
      dispatch({ type: "UPDATE_INGREDIENT", index, amount: 0 })
      return
    }

    const amount = Number.parseFloat(value)
    if (!isNaN(amount) && amount >= 0) {
      dispatch({ type: "UPDATE_INGREDIENT", index, amount })
    }
  }

  return (
    <div className="space-y-6">
      {state.ingredients.map((ingredient, index) => (
        <div key={ingredient.name} className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <Label
              htmlFor={`ingredient-${index}`}
              className="mb-2 block font-serif text-lg font-medium text-amber-900 dark:text-amber-100"
            >
              {t(ingredient.name as TranslationKey)}
            </Label>
            <div className="relative">
              <div className="absolute inset-0 rounded-md bg-gradient-to-r from-amber-100 to-orange-100 opacity-20 dark:from-amber-900 dark:to-orange-900" />
              <div className="relative rounded-md border border-amber-300 bg-white/50 dark:border-amber-700 dark:bg-amber-950/50">
                <div className="absolute top-1/2 left-3 -translate-y-1/2 transform font-serif text-amber-600 dark:text-amber-400">
                  ⚖
                </div>
                <Input
                  id={`ingredient-${index}`}
                  data-testid={`ingredient-input-${ingredient.name}`}
                  type="number"
                  value={
                    ingredient.amount === 0
                      ? ""
                      : (Math.round(ingredient.amount * 10) / 10).toString()
                  }
                  onChange={(e) => handleAmountChange(index, e.target.value)}
                  className="border-0 bg-transparent pr-16 pl-10 font-mono text-lg focus:ring-2 focus:ring-amber-400 dark:focus:ring-amber-600"
                  step="0.1"
                  min="0"
                  placeholder="0"
                />
                <div className="absolute top-1/2 right-3 -translate-y-1/2 transform font-serif text-sm text-amber-600 dark:text-amber-400">
                  {ingredient.unit}
                </div>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div
              data-testid={`ingredient-ratio-${ingredient.name}`}
              className="font-serif text-sm text-amber-600 dark:text-amber-400"
            >
              Ratio:{" "}
              {state.ingredients[0].amount === 0
                ? "0"
                : Math.round((ingredient.amount / state.ingredients[0].amount) * 1000) / 1000}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
