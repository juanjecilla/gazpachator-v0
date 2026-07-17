"use client"

import { useGazpacho } from "@/contexts/gazpacho-context"
import type { CustomProportions } from "@/contexts/gazpacho-context"
import type { TranslationKey } from "@/lib/translations"
import { BASE_INGREDIENT } from "@/lib/gazpacho-calculator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SlidersHorizontal, RotateCcw } from "lucide-react"

// Percent-based custom proportions editor. Each non-tomato ingredient is shown
// as a percentage of the tomato base (which stays fixed at 100%); editing a
// value live-recomputes the recipe through SET_CUSTOM_PROPORTIONS.
export function ProportionEditor() {
  const { state, dispatch, t } = useGazpacho()
  const { isCustomMode, customProportions, ingredients } = state

  const nonTomato = ingredients.filter((ing) => ing.name !== BASE_INGREDIENT)

  const handlePercentChange = (name: string, value: string) => {
    const percent = value === "" ? 0 : Number.parseFloat(value)
    if (Number.isNaN(percent) || percent < 0) return

    const next: CustomProportions = { ...customProportions, [name]: percent }
    dispatch({ type: "SET_CUSTOM_PROPORTIONS", proportions: next })
  }

  return (
    <Card
      data-testid="proportion-editor"
      className="border-2 border-amber-200 bg-white/80 dark:border-amber-800 dark:bg-amber-950/80"
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 font-serif text-amber-900 dark:text-amber-100">
            <SlidersHorizontal className="h-4 w-4" />
            {t("customProportions")}
          </CardTitle>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              data-testid="use-custom-proportions-toggle"
              checked={isCustomMode}
              onChange={() => dispatch({ type: "TOGGLE_CUSTOM_MODE" })}
              className="h-4 w-4 rounded border-amber-300 accent-amber-600 dark:border-amber-700"
            />
            <span className="font-serif text-sm text-amber-700 dark:text-amber-300">
              {t("useCustomProportions")}
            </span>
          </label>
        </div>
      </CardHeader>

      {isCustomMode && (
        <CardContent className="space-y-4">
          <p className="font-serif text-sm text-amber-600 dark:text-amber-400">
            {t("proportionHelper")}
          </p>

          <div
            data-testid="proportion-tomato-base"
            className="flex items-center justify-between rounded-md border border-amber-200 bg-amber-50/80 px-3 py-2 dark:border-amber-800 dark:bg-amber-900/30"
          >
            <span className="font-serif text-sm font-medium text-amber-900 dark:text-amber-100">
              {t("tomatoBase")}
            </span>
            <span className="font-mono text-sm text-amber-600 dark:text-amber-400">100%</span>
          </div>

          {nonTomato.map((ingredient) => (
            <div key={ingredient.name} className="flex items-center justify-between gap-3">
              <Label
                htmlFor={`proportion-${ingredient.name}`}
                className="font-serif text-sm text-amber-900 dark:text-amber-100"
              >
                {t(ingredient.name as TranslationKey)}
              </Label>
              <div className="relative w-28">
                <Input
                  id={`proportion-${ingredient.name}`}
                  data-testid={`proportion-input-${ingredient.name}`}
                  type="number"
                  step="0.1"
                  min="0"
                  value={
                    customProportions[ingredient.name] === undefined
                      ? ""
                      : (Math.round(customProportions[ingredient.name] * 10) / 10).toString()
                  }
                  onChange={(e) => handlePercentChange(ingredient.name, e.target.value)}
                  className="pr-7 font-mono"
                />
                <span className="absolute top-1/2 right-3 -translate-y-1/2 font-serif text-sm text-amber-600 dark:text-amber-400">
                  %
                </span>
              </div>
            </div>
          ))}

          <Button
            data-testid="reset-proportions-button"
            variant="outline"
            className="w-full border-2 border-amber-300 bg-transparent font-serif hover:bg-amber-50 dark:border-amber-700 dark:hover:bg-amber-950"
            onClick={() => dispatch({ type: "RESET_PROPORTIONS" })}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            {t("resetProportions")}
          </Button>
        </CardContent>
      )}
    </Card>
  )
}
