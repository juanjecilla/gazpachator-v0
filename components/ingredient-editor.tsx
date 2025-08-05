"use client"

import { useGazpacho } from "@/contexts/gazpacho-context"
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
        <div key={ingredient.name} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="md:col-span-2">
            <Label
              htmlFor={`ingredient-${index}`}
              className="font-serif text-lg font-medium text-amber-900 dark:text-amber-100 block mb-2"
            >
              {t(ingredient.name)}
            </Label>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900 dark:to-orange-900 rounded-md opacity-20" />
              <div className="relative bg-white/50 dark:bg-amber-950/50 rounded-md border border-amber-300 dark:border-amber-700">
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-amber-600 dark:text-amber-400 font-serif">
                  ⚖
                </div>
                <Input
                  id={`ingredient-${index}`}
                  type="number"
                  value={ingredient.amount === 0 ? "" : (Math.round(ingredient.amount * 10) / 10).toString()}
                  onChange={(e) => handleAmountChange(index, e.target.value)}
                  className="pl-10 pr-16 font-mono text-lg bg-transparent border-0 focus:ring-2 focus:ring-amber-400 dark:focus:ring-amber-600"
                  step="0.1"
                  min="0"
                  placeholder="0"
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-amber-600 dark:text-amber-400 font-serif text-sm">
                  {ingredient.unit}
                </div>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-sm text-amber-600 dark:text-amber-400 font-serif">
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
