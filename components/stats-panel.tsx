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
      <Card className="bg-white/80 dark:bg-amber-950/80 backdrop-blur-sm border-2 border-amber-200 dark:border-amber-800">
        <CardHeader className="pb-3">
          <CardTitle className="font-serif text-amber-900 dark:text-amber-100 flex items-center gap-2">
            <Beaker className="w-5 h-5" />
            {t("estimatedVolume")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold font-mono text-amber-800 dark:text-amber-200">{state.totalVolume}L</div>
          <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">
            Perfect for {Math.ceil(state.totalVolume * 4)} servings
          </p>
        </CardContent>
      </Card>

      {/* Made It Counter */}
      <Card className="bg-white/80 dark:bg-amber-950/80 backdrop-blur-sm border-2 border-amber-200 dark:border-amber-800">
        <CardHeader className="pb-3">
          <CardTitle className="font-serif text-amber-900 dark:text-amber-100 flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            {t("madeItCounter")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-2xl font-bold font-mono text-amber-800 dark:text-amber-200">{state.madeItCount}</div>
          <Button
            onClick={handleMadeIt}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-serif"
          >
            {t("madeItButton")}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
