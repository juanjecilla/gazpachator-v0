"use client"

import { useState } from "react"
import { useGazpacho } from "@/contexts/gazpacho-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Settings, Save, Upload } from "lucide-react"

export function CustomRatioModal() {
  const { state, dispatch, t } = useGazpacho()
  const [isOpen, setIsOpen] = useState(false)
  const [newRatioName, setNewRatioName] = useState("")

  const handleSaveRatio = () => {
    if (!newRatioName.trim()) return

    // Use current ingredient amounts as the new ratio base
    const newRatioIngredients = state.ingredients.map((ing) => ({
      ...ing,
      ratio: ing.amount, // This becomes the new base ratio
    }))

    dispatch({
      type: "SET_CUSTOM_RATIO",
      name: newRatioName,
      ingredients: newRatioIngredients,
    })

    setNewRatioName("")
    setIsOpen(false)
  }

  const handleLoadRatio = (ratioName: string) => {
    dispatch({ type: "LOAD_RATIO", name: ratioName })
    setIsOpen(false)
  }

  const handleDeleteRatio = (ratioName: string) => {
    if (ratioName === "Juanje's Original") return

    // Create new ratios object without the deleted ratio
    const newCustomRatios = { ...state.customRatios }
    delete newCustomRatios[ratioName]

    // Update the state with new ratios
    const updatedState = {
      ...state,
      customRatios: newCustomRatios,
    }

    // If we're deleting the current ratio, switch to original
    if (state.currentRatioName === ratioName) {
      dispatch({ type: "LOAD_RATIO", name: "Juanje's Original" })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="w-full font-serif border-2 border-amber-300 dark:border-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950 bg-transparent"
        >
          <Settings className="w-4 h-4 mr-2" />
          {t("customRatios")}
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-white dark:bg-amber-950 border-2 border-amber-200 dark:border-amber-800">
        <DialogHeader>
          <DialogTitle className="font-serif text-amber-900 dark:text-amber-100">{t("customRatios")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Save Current Ratio */}
          <div className="space-y-3">
            <Label className="font-serif text-amber-900 dark:text-amber-100">{t("saveRatio")}</Label>
            <div className="flex gap-2">
              <Input
                value={newRatioName}
                onChange={(e) => setNewRatioName(e.target.value)}
                placeholder="My Custom Ratio"
                className="font-serif"
              />
              <Button onClick={handleSaveRatio} disabled={!newRatioName.trim()}>
                <Save className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Load Existing Ratio */}
          <div className="space-y-3">
            <Label className="font-serif text-amber-900 dark:text-amber-100">{t("loadRatio")}</Label>
            <div className="space-y-2">
              {Object.keys(state.customRatios).map((ratioName) => (
                <div key={ratioName} className="flex gap-2">
                  <Button
                    variant={state.currentRatioName === ratioName ? "default" : "outline"}
                    className="flex-1 justify-start font-serif"
                    onClick={() => handleLoadRatio(ratioName)}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {ratioName}
                  </Button>
                  {ratioName !== "Juanje's Original" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteRatio(ratioName)}
                      className="text-red-600 hover:text-red-700"
                    >
                      ×
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
