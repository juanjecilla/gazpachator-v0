"use client"

import { useGazpacho } from "@/contexts/gazpacho-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Beaker, Trophy } from "lucide-react"

export function StatsPanel() {
  const { state, dispatch, t } = useGazpacho()

  const handleMadeIt = () => {
    dispatch({ type: "INCREMENT_MADE_IT" })
  }

  return (
    <div className="space-y-4">
      {/* Volume Card */}
      <Card className="border-2 border-amber-200 bg-white/80 backdrop-blur-sm dark:border-amber-800 dark:bg-amber-950/80">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 font-serif text-amber-900 dark:text-amber-100">
            <Beaker className="h-5 w-5" />
            {t("estimatedVolume")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            data-testid="volume-value"
            className="font-mono text-3xl font-bold text-amber-800 dark:text-amber-200"
          >
            {state.totalVolume}L
          </div>
          <p className="mt-1 text-sm text-amber-600 dark:text-amber-400">
            Perfect for {Math.ceil(state.totalVolume * 4)} servings
          </p>
        </CardContent>
      </Card>

      {/* Made It Counter */}
      <Card className="border-2 border-amber-200 bg-white/80 backdrop-blur-sm dark:border-amber-800 dark:bg-amber-950/80 print:hidden">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 font-serif text-amber-900 dark:text-amber-100">
            <Trophy className="h-5 w-5" />
            {t("madeItCounter")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            data-testid="made-it-count"
            className="font-mono text-2xl font-bold text-amber-800 dark:text-amber-200"
          >
            {state.madeItCount}
          </div>
          <Button
            data-testid="made-it-button"
            onClick={handleMadeIt}
            disabled={state.hasMadeIt}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 font-serif text-white hover:from-amber-600 hover:to-orange-600 disabled:opacity-60"
          >
            {t("madeItButton")}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
