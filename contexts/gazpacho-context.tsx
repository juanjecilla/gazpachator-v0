"use client"

import type React from "react"
import { createContext, useContext, useReducer, useEffect, useState } from "react"
import {
  GazpachoCalculator,
  CustomCalculationStrategy,
  deriveProportions,
  type CustomProportions,
} from "@/lib/gazpacho-calculator"
import { StorageService } from "@/lib/storage-service"
import { translations, type Language, type TranslationKey } from "@/lib/translations"

export interface Ingredient {
  name: string
  amount: number
  unit: string
  ratio: number
}

// A saved snapshot of the current recipe: the ingredient amounts as they were
// when the user hit "save", plus a name, timestamp and optional notes. Loading
// one restores the exact ingredient list and recomputes the volume.
export interface SavedRecipe {
  id: string
  name: string
  createdAt: string
  ingredients: Ingredient[]
  currentRatioName: string
  notes?: string
}

// Favorites are tracked as a plain list of SavedRecipe ids (mirrors bolt's
// `gazpacho-favorite-ids` model) so a recipe can be starred/unstarred without
// mutating the recipe record itself.
export type FavoriteId = string

// Re-export so consumers importing from the context keep a single source.
export type { CustomProportions }

export interface GazpachoState {
  ingredients: Ingredient[]
  customRatios: { [key: string]: Ingredient[] }
  currentRatioName: string
  totalVolume: number
  // Percent-of-tomato proportions currently loaded into the proportion editor,
  // keyed by non-tomato ingredient name. Kept in sync with `ingredients` so the
  // editor always reflects the live recipe.
  customProportions: CustomProportions
  // Whether the percent-based proportion editor is the active editing surface.
  isCustomMode: boolean
  madeItCount: number
  // Whether this visitor has already counted their "I've Made It!" tap.
  // Persisted separately via StorageService's `user-made-it` flag so the
  // counter can only be incremented once per visitor.
  hasMadeIt: boolean
  language: Language
  // Saved recipe snapshots, newest first. Persisted as part of the state blob.
  savedRecipes: SavedRecipe[]
  // Ids of the saved recipes marked as favorites.
  favoriteIds: FavoriteId[]
}

type GazpachoAction =
  | { type: "UPDATE_INGREDIENT"; index: number; amount: number }
  | { type: "SET_CUSTOM_RATIO"; name: string; ingredients: Ingredient[] }
  | { type: "LOAD_RATIO"; name: string }
  | { type: "INCREMENT_MADE_IT" }
  | { type: "SET_LANGUAGE"; language: Language }
  | { type: "LOAD_STATE"; state: Partial<GazpachoState> }
  | { type: "SAVE_RECIPE"; name: string; notes?: string }
  | { type: "LOAD_SAVED"; id: string }
  | { type: "DELETE_SAVED"; id: string }
  | { type: "TOGGLE_FAVORITE"; id: string }
  | { type: "SET_CUSTOM_PROPORTIONS"; proportions: CustomProportions }
  | { type: "TOGGLE_CUSTOM_MODE" }
  | { type: "RESET_PROPORTIONS" }

const defaultIngredients: Ingredient[] = [
  { name: "tomato", amount: 1000, unit: "g", ratio: 1000 },
  { name: "cucumber", amount: 333, unit: "g", ratio: 333 },
  { name: "greenPepper", amount: 167, unit: "g", ratio: 167 },
  { name: "garlic", amount: 12, unit: "g", ratio: 12 },
  { name: "oliveOil", amount: 15, unit: "ml", ratio: 15 },
  { name: "salt", amount: 6, unit: "g", ratio: 6 },
  { name: "vinegar", amount: 18, unit: "ml", ratio: 18 },
]

// The percentages the proportion editor starts from, derived once from the
// default recipe so it and the ingredient list can never drift apart.
const defaultProportions: CustomProportions = deriveProportions(defaultIngredients)

const initialState: GazpachoState = {
  ingredients: defaultIngredients,
  customRatios: { "Juanje's Original": defaultIngredients },
  currentRatioName: "Juanje's Original",
  totalVolume: 1.551, // Approximate volume in liters
  customProportions: defaultProportions,
  isCustomMode: false,
  madeItCount: 0,
  hasMadeIt: false,
  language: "en",
  savedRecipes: [],
  favoriteIds: [],
}

function gazpachoReducer(state: GazpachoState, action: GazpachoAction): GazpachoState {
  switch (action.type) {
    case "UPDATE_INGREDIENT": {
      const calculator = new GazpachoCalculator(state.ingredients)
      const newIngredients = calculator.adjustProportions(action.index, action.amount)
      const totalVolume = calculator.calculateVolume(newIngredients)

      return {
        ...state,
        ingredients: newIngredients,
        totalVolume,
        // Keep the editor's percentages in step with the live recipe.
        customProportions: deriveProportions(newIngredients),
      }
    }

    case "SET_CUSTOM_RATIO": {
      const newCustomRatios = {
        ...state.customRatios,
        [action.name]: action.ingredients,
      }

      return {
        ...state,
        customRatios: newCustomRatios,
        currentRatioName: action.name,
        ingredients: action.ingredients,
        totalVolume: new GazpachoCalculator(action.ingredients).calculateVolume(action.ingredients),
        // Named ratios capture whatever proportions are live when saved, so the
        // editor snaps to the newly-activated ratio's percentages.
        customProportions: deriveProportions(action.ingredients),
      }
    }

    case "LOAD_RATIO": {
      const ratio = state.customRatios[action.name]
      if (!ratio) return state

      const loadedIngredients = ratio.map((ing) => ({ ...ing }))

      return {
        ...state,
        currentRatioName: action.name,
        ingredients: loadedIngredients,
        totalVolume: new GazpachoCalculator(loadedIngredients).calculateVolume(loadedIngredients),
        // Restore the proportions the ratio was saved with.
        customProportions: deriveProportions(loadedIngredients),
      }
    }

    case "INCREMENT_MADE_IT": {
      // Gate: one increment per visitor. Once they've made it, further taps
      // are no-ops. The `hasMadeIt` flag is persisted so this holds across
      // reloads (see StorageService.getUserMadeIt / setUserMadeIt).
      if (state.hasMadeIt) return state

      return {
        ...state,
        madeItCount: state.madeItCount + 1,
        hasMadeIt: true,
      }
    }

    case "SET_LANGUAGE": {
      return {
        ...state,
        language: action.language,
      }
    }

    case "SAVE_RECIPE": {
      // Snapshot the current recipe. id/createdAt are generated here; the rest
      // is a deep-ish copy of the ingredients so later edits don't mutate it.
      const recipe: SavedRecipe = {
        id: crypto.randomUUID(),
        name: action.name,
        createdAt: new Date().toISOString(),
        ingredients: state.ingredients.map((ing) => ({ ...ing })),
        currentRatioName: state.currentRatioName,
        ...(action.notes ? { notes: action.notes } : {}),
      }

      return {
        ...state,
        savedRecipes: [recipe, ...state.savedRecipes],
      }
    }

    case "LOAD_SAVED": {
      const recipe = state.savedRecipes.find((r) => r.id === action.id)
      if (!recipe) return state

      const loadedIngredients = recipe.ingredients.map((ing) => ({ ...ing }))

      return {
        ...state,
        currentRatioName: recipe.currentRatioName,
        ingredients: loadedIngredients,
        totalVolume: new GazpachoCalculator(loadedIngredients).calculateVolume(loadedIngredients),
        customProportions: deriveProportions(loadedIngredients),
      }
    }

    case "DELETE_SAVED": {
      return {
        ...state,
        savedRecipes: state.savedRecipes.filter((r) => r.id !== action.id),
        // Deleting a recipe also drops it from favorites.
        favoriteIds: state.favoriteIds.filter((id) => id !== action.id),
      }
    }

    case "TOGGLE_FAVORITE": {
      const isFavorite = state.favoriteIds.includes(action.id)
      return {
        ...state,
        favoriteIds: isFavorite
          ? state.favoriteIds.filter((id) => id !== action.id)
          : [...state.favoriteIds, action.id],
      }
    }

    case "SET_CUSTOM_PROPORTIONS": {
      // Live-apply the edited percentages against the current tomato base and
      // recompute every ingredient amount + volume. Editing implies custom mode.
      const newIngredients = new CustomCalculationStrategy().calculate(
        state.ingredients,
        action.proportions,
      )

      return {
        ...state,
        ingredients: newIngredients,
        customProportions: action.proportions,
        isCustomMode: true,
        totalVolume: new GazpachoCalculator(newIngredients).calculateVolume(newIngredients),
      }
    }

    case "TOGGLE_CUSTOM_MODE": {
      const enabling = !state.isCustomMode
      return {
        ...state,
        isCustomMode: enabling,
        // When switching the editor on, seed it from the live recipe so the
        // percentages shown match what is currently on screen.
        customProportions: enabling
          ? deriveProportions(state.ingredients)
          : state.customProportions,
      }
    }

    case "RESET_PROPORTIONS": {
      // Restore the default percentages and re-apply them to the current base.
      const newIngredients = new CustomCalculationStrategy().calculate(
        state.ingredients,
        defaultProportions,
      )

      return {
        ...state,
        ingredients: newIngredients,
        customProportions: defaultProportions,
        totalVolume: new GazpachoCalculator(newIngredients).calculateVolume(newIngredients),
      }
    }

    case "LOAD_STATE": {
      return {
        ...state,
        ...action.state,
      }
    }

    default:
      return state
  }
}

const GazpachoContext = createContext<{
  state: GazpachoState
  dispatch: React.Dispatch<GazpachoAction>
  t: (key: TranslationKey) => string
} | null>(null)

export function GazpachoProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gazpachoReducer, initialState)
  const [storage] = useState(() => new StorageService())

  // Migrate the storage schema, then load + validate saved state on mount.
  // The `user-made-it` flag is read independently of the state blob so the
  // counter stays gated even for legacy payloads written before the flag.
  useEffect(() => {
    storage.migrate()
    const savedState = storage.loadState() ?? {}
    const alreadyMadeIt = storage.getUserMadeIt()
    dispatch({
      type: "LOAD_STATE",
      state: alreadyMadeIt ? { ...savedState, hasMadeIt: true } : savedState,
    })
  }, [storage])

  // Save state changes
  useEffect(() => {
    storage.saveState(state)
  }, [state, storage])

  // Persist the "already made it" flag once this visitor has counted their tap.
  useEffect(() => {
    if (state.hasMadeIt) storage.setUserMadeIt()
  }, [state.hasMadeIt, storage])

  const t = (key: TranslationKey): string => {
    return translations[state.language]?.[key] || key
  }

  return (
    <GazpachoContext.Provider value={{ state, dispatch, t }}>{children}</GazpachoContext.Provider>
  )
}

export function useGazpacho() {
  const context = useContext(GazpachoContext)
  if (!context) {
    throw new Error("useGazpacho must be used within a GazpachoProvider")
  }
  return context
}
