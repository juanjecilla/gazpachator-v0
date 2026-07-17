"use client"

import { useState } from "react"
import { useGazpacho } from "@/contexts/gazpacho-context"
import type { SavedRecipe } from "@/contexts/gazpacho-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { BookOpen, Star, Trash2, Upload, Plus, Save } from "lucide-react"

export function RecipeHistoryPanel() {
  const { state, dispatch, t } = useGazpacho()
  const [isSaveOpen, setIsSaveOpen] = useState(false)
  const [name, setName] = useState("")
  const [notes, setNotes] = useState("")
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const { savedRecipes, favoriteIds } = state
  const isFavorite = (id: string) => favoriteIds.includes(id)
  // Favorites float to the top, keeping their relative (newest-first) order.
  const orderedRecipes = [
    ...savedRecipes.filter((r) => isFavorite(r.id)),
    ...savedRecipes.filter((r) => !isFavorite(r.id)),
  ]

  const handleSave = () => {
    if (!name.trim()) return
    dispatch({ type: "SAVE_RECIPE", name: name.trim(), notes: notes.trim() || undefined })
    setName("")
    setNotes("")
    setIsSaveOpen(false)
  }

  const handleDelete = (id: string) => {
    // Two-click confirm: first click arms, second click deletes.
    if (confirmDeleteId === id) {
      dispatch({ type: "DELETE_SAVED", id })
      setConfirmDeleteId(null)
    } else {
      setConfirmDeleteId(id)
    }
  }

  const RecipeItem = ({ recipe }: { recipe: SavedRecipe }) => (
    <div
      data-testid={`saved-recipe-${recipe.name}`}
      className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/80 p-2 dark:border-amber-800 dark:bg-amber-900/30"
    >
      <div className="min-w-0 flex-1">
        <div className="truncate font-serif text-sm font-medium text-amber-900 dark:text-amber-100">
          {recipe.name}
        </div>
        <div className="font-mono text-xs text-amber-600 dark:text-amber-400">
          {Math.round(recipe.ingredients[0]?.amount ?? 0)}g ·{" "}
          {new Date(recipe.createdAt).toLocaleDateString()}
        </div>
        {recipe.notes && (
          <div className="mt-1 text-xs text-amber-700 italic dark:text-amber-300">
            {recipe.notes}
          </div>
        )}
      </div>
      <div className="flex shrink-0 gap-1">
        <Button
          data-testid={`favorite-${recipe.name}`}
          variant="ghost"
          size="sm"
          onClick={() => dispatch({ type: "TOGGLE_FAVORITE", id: recipe.id })}
          aria-label={t("favoriteRecipe")}
          aria-pressed={isFavorite(recipe.id)}
          title={t("favoriteRecipe")}
          className="h-8 w-8 p-0 text-amber-500 hover:text-amber-600"
        >
          <Star className="h-4 w-4" fill={isFavorite(recipe.id) ? "currentColor" : "none"} />
        </Button>
        <Button
          data-testid={`load-saved-${recipe.name}`}
          variant="ghost"
          size="sm"
          onClick={() => dispatch({ type: "LOAD_SAVED", id: recipe.id })}
          aria-label={t("loadRecipe")}
          title={t("loadRecipe")}
          className="h-8 w-8 p-0 text-amber-600 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-200"
        >
          <Upload className="h-4 w-4" />
        </Button>
        <Button
          data-testid={`delete-saved-${recipe.name}`}
          variant="ghost"
          size="sm"
          onClick={() => handleDelete(recipe.id)}
          aria-label={t("deleteRecipe")}
          title={confirmDeleteId === recipe.id ? t("confirmDelete") : t("deleteRecipe")}
          className={
            confirmDeleteId === recipe.id
              ? "h-8 w-8 p-0 text-red-600 dark:text-red-400"
              : "h-8 w-8 p-0 text-amber-400 hover:text-red-500 dark:hover:text-red-400"
          }
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )

  return (
    <Card className="border-2 border-amber-200 bg-white/80 backdrop-blur-sm dark:border-amber-800 dark:bg-amber-950/80 print:hidden">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 font-serif text-amber-900 dark:text-amber-100">
          <BookOpen className="h-5 w-5" />
          {t("savedRecipes")}
          {savedRecipes.length > 0 && (
            <span
              data-testid="saved-recipes-count"
              className="rounded-full bg-amber-200 px-2 py-0.5 font-mono text-xs text-amber-800 dark:bg-amber-800 dark:text-amber-200"
            >
              {savedRecipes.length}
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Dialog open={isSaveOpen} onOpenChange={setIsSaveOpen}>
          <DialogTrigger asChild>
            <Button
              data-testid="save-recipe-trigger"
              variant="outline"
              className="w-full border-2 border-dashed border-amber-300 bg-transparent font-serif hover:bg-amber-50 dark:border-amber-700 dark:hover:bg-amber-950"
            >
              <Plus className="mr-2 h-4 w-4" />
              {t("saveRecipe")}
            </Button>
          </DialogTrigger>
          <DialogContent className="border-2 border-amber-200 bg-white dark:border-amber-800 dark:bg-amber-950">
            <DialogHeader>
              <DialogTitle className="font-serif text-amber-900 dark:text-amber-100">
                {t("saveRecipe")}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="font-serif text-amber-900 dark:text-amber-100">
                  {t("recipeName")}
                </Label>
                <Input
                  data-testid="recipe-name-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSave()}
                  placeholder={t("recipeName")}
                  className="font-serif"
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <Label className="font-serif text-amber-900 dark:text-amber-100">
                  {t("recipeNotes")}
                </Label>
                <Input
                  data-testid="recipe-notes-input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t("recipeNotes")}
                  className="font-serif"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  data-testid="save-recipe-button"
                  onClick={handleSave}
                  disabled={!name.trim()}
                  className="flex-1 font-serif"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {t("save")}
                </Button>
                <Button
                  data-testid="cancel-save-button"
                  variant="outline"
                  onClick={() => {
                    setIsSaveOpen(false)
                    setName("")
                    setNotes("")
                  }}
                  className="font-serif"
                >
                  {t("cancel")}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {savedRecipes.length === 0 ? (
          <p
            data-testid="no-saved-recipes"
            className="py-2 text-center font-serif text-sm text-amber-600 dark:text-amber-400"
          >
            {t("noSavedRecipes")}
          </p>
        ) : (
          <div className="max-h-72 space-y-2 overflow-y-auto">
            {orderedRecipes.map((recipe) => (
              <RecipeItem key={recipe.id} recipe={recipe} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
