"use client"

import { useGazpacho } from "@/contexts/gazpacho-context"
import { Button } from "@/components/ui/button"
import { GazpachoCalculator } from "@/lib/gazpacho-calculator"
import { Share2, Download } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function ExportButton() {
  const { state, t } = useGazpacho()

  const handleExportText = () => {
    const calculator = new GazpachoCalculator(state.ingredients)
    const recipeText = calculator.exportRecipe(state.ingredients, state.language)

    if (navigator.share) {
      navigator.share({
        title: "Gazpacho Recipe",
        text: recipeText,
      })
    } else {
      navigator.clipboard.writeText(recipeText)
      // You could add a toast notification here
    }
  }

  const handleDownloadRecipe = () => {
    const calculator = new GazpachoCalculator(state.ingredients)
    const recipeText = calculator.exportRecipe(state.ingredients, state.language)

    const blob = new Blob([recipeText], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "gazpacho-recipe.txt"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          data-testid="export-trigger"
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 font-serif text-white hover:from-green-700 hover:to-emerald-700"
        >
          <Share2 className="mr-2 h-4 w-4" />
          {t("exportRecipe")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuItem data-testid="export-share" onClick={handleExportText}>
          <Share2 className="mr-2 h-4 w-4" />
          Share Recipe
        </DropdownMenuItem>
        <DropdownMenuItem data-testid="export-download" onClick={handleDownloadRecipe}>
          <Download className="mr-2 h-4 w-4" />
          Download as Text
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
