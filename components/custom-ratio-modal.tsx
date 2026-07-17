"use client"

import { useState } from "react"
import { useGazpacho } from "@/contexts/gazpacho-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
    dispatch({ type: "LOAD_STATE", state: { customRatios: newCustomRatios } })

    // If we're deleting the current ratio, switch to original
    if (state.currentRatioName === ratioName) {
      dispatch({ type: "LOAD_RATIO", name: "Juanje's Original" })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          data-testid="custom-ratios-trigger"
          variant="outline"
          className="w-full border-2 border-amber-300 bg-transparent font-serif hover:bg-amber-50 dark:border-amber-700 dark:hover:bg-amber-950"
        >
          <Settings className="mr-2 h-4 w-4" />
          {t("customRatios")}
        </Button>
      </DialogTrigger>
      <DialogContent className="border-2 border-amber-200 bg-white dark:border-amber-800 dark:bg-amber-950">
        <DialogHeader>
          <DialogTitle className="font-serif text-amber-900 dark:text-amber-100">
            {t("customRatios")}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Save Current Ratio */}
          <div className="space-y-3">
            <Label className="font-serif text-amber-900 dark:text-amber-100">
              {t("saveRatio")}
            </Label>
            <div className="flex gap-2">
              <Input
                data-testid="ratio-name-input"
                value={newRatioName}
                onChange={(e) => setNewRatioName(e.target.value)}
                placeholder="My Custom Ratio"
                className="font-serif"
              />
              <Button
                data-testid="save-ratio-button"
                onClick={handleSaveRatio}
                disabled={!newRatioName.trim()}
              >
                <Save className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Load Existing Ratio */}
          <div className="space-y-3">
            <Label className="font-serif text-amber-900 dark:text-amber-100">
              {t("loadRatio")}
            </Label>
            <div className="space-y-2">
              {Object.keys(state.customRatios).map((ratioName) => (
                <div key={ratioName} data-testid={`ratio-row-${ratioName}`} className="flex gap-2">
                  <Button
                    data-testid={`load-ratio-${ratioName}`}
                    variant={state.currentRatioName === ratioName ? "default" : "outline"}
                    className="flex-1 justify-start font-serif"
                    onClick={() => handleLoadRatio(ratioName)}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {ratioName}
                  </Button>
                  {ratioName !== "Juanje's Original" && (
                    <Button
                      data-testid={`delete-ratio-${ratioName}`}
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
