"use client"

import { useGazpacho } from "@/contexts/gazpacho-context"
import { Button } from "@/components/ui/button"
import { Printer } from "lucide-react"

// Triggers the browser's native print flow. The `@media print` rules in
// app/globals.css hide the surrounding app chrome (this button included) and
// flatten the remaining recipe editor + volume/servings card into a clean,
// single-column, ink-friendly sheet.
export function PrintButton() {
  const { t } = useGazpacho()

  const handlePrint = () => {
    window.print()
  }

  return (
    <Button
      data-testid="print-recipe-button"
      onClick={handlePrint}
      variant="outline"
      className="w-full border-2 border-amber-300 bg-transparent font-serif hover:bg-amber-50 dark:border-amber-700 dark:hover:bg-amber-950 print:hidden"
    >
      <Printer className="mr-2 h-4 w-4" />
      {t("printRecipe")}
    </Button>
  )
}
