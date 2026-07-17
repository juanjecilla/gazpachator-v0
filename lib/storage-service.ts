import type { GazpachoState, Ingredient } from "@/contexts/gazpacho-context"
import type { Language } from "@/lib/translations"

const VALID_LANGUAGES: readonly Language[] = ["en", "es", "fr", "de"]

// --- Per-field shape guards -------------------------------------------------
// The persisted blob is untrusted: it may be a corrupt, partial or legacy
// payload written by an older version of the app. Every field is validated
// individually so an invalid field is dropped (its default is kept) instead of
// poisoning the whole reducer state (e.g. a non-array `ingredients` crashing
// `.map`).

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value)
}

function isIngredient(value: unknown): value is Ingredient {
  if (typeof value !== "object" || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.name === "string" &&
    isFiniteNumber(v.amount) &&
    typeof v.unit === "string" &&
    isFiniteNumber(v.ratio)
  )
}

function isIngredientArray(value: unknown): value is Ingredient[] {
  return Array.isArray(value) && value.every(isIngredient)
}

function isCustomRatios(value: unknown): value is GazpachoState["customRatios"] {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false
  return Object.values(value as Record<string, unknown>).every(isIngredientArray)
}

function isSavedRecipe(value: unknown): value is GazpachoState["savedRecipes"][number] {
  if (typeof value !== "object" || value === null) return false
  const r = value as Record<string, unknown>
  return (
    typeof r.id === "string" &&
    typeof r.name === "string" &&
    typeof r.createdAt === "string" &&
    typeof r.currentRatioName === "string" &&
    isIngredientArray(r.ingredients) &&
    (r.notes === undefined || typeof r.notes === "string")
  )
}

function isSavedRecipeArray(value: unknown): value is GazpachoState["savedRecipes"] {
  return Array.isArray(value) && value.every(isSavedRecipe)
}

function isFavoriteIdArray(value: unknown): value is GazpachoState["favoriteIds"] {
  return Array.isArray(value) && value.every((id) => typeof id === "string")
}

function isCustomProportions(value: unknown): value is GazpachoState["customProportions"] {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false
  return Object.values(value as Record<string, unknown>).every(isFiniteNumber)
}

function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && (VALID_LANGUAGES as readonly string[]).includes(value)
}

/**
 * Validate an untrusted parsed payload into a `Partial<GazpachoState>`.
 * Valid fields are copied through; invalid ones are dropped (with a warning)
 * so the reducer keeps its default for them.
 */
function validateState(raw: unknown): Partial<GazpachoState> {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    console.warn("StorageService: stored state is not an object; ignoring it")
    return {}
  }

  const data = raw as Record<string, unknown>
  const state: Partial<GazpachoState> = {}

  const keep = <K extends keyof GazpachoState>(
    key: K,
    guard: (value: unknown) => value is GazpachoState[K],
  ): void => {
    if (!(key in data)) return
    if (guard(data[key])) {
      state[key] = data[key] as GazpachoState[K]
    } else {
      console.warn(`StorageService: dropping invalid "${key}" field from stored state`)
    }
  }

  keep("ingredients", isIngredientArray)
  keep("customRatios", isCustomRatios)
  keep("currentRatioName", (v): v is string => typeof v === "string")
  keep("totalVolume", isFiniteNumber)
  keep("madeItCount", isFiniteNumber)
  keep("hasMadeIt", (v): v is boolean => typeof v === "boolean")
  keep("language", isLanguage)
  keep("savedRecipes", isSavedRecipeArray)
  keep("favoriteIds", isFavoriteIdArray)
  keep("customProportions", isCustomProportions)
  keep("isCustomMode", (v): v is boolean => typeof v === "boolean")

  return state
}

// Singleton pattern for storage management
export class StorageService {
  private static instance: StorageService
  private readonly STORAGE_KEY = "gazpacho-calculator-state"
  private readonly STORAGE_VERSION_KEY = "gazpacho-storage-version"
  private readonly USER_MADE_IT_KEY = "user-made-it"

  // Current on-disk schema version. Bump this whenever the persisted shape of
  // GazpachoState changes, and add a matching migration step in migrate().
  private readonly CURRENT_VERSION = 1

  constructor() {
    if (StorageService.instance) {
      return StorageService.instance
    }
    StorageService.instance = this
  }

  /**
   * Reconcile the persisted schema version with CURRENT_VERSION, running any
   * migrations in between. Call once on app start, before loadState().
   *
   * Versioning mirrors gazpachator-bolt: the version is a standalone integer
   * kept under `gazpacho-storage-version`, independent of the state blob.
   *
   * Migration path:
   *   (no key) / v0 -> v1  Baseline. Legacy blobs written before versioning
   *     carry no version key; they are treated as v1 and made safe purely by
   *     loadState()'s field-by-field validation — no data transform needed.
   *
   * Recipe history (savedRecipes / favoriteIds) and the proportion editor
   * (customProportions / isCustomMode) were both added as additive fields with
   * safe defaults: an older blob simply lacks the keys, and validateState keeps
   * the reducer's default for missing fields. Those are backward-compatible
   * shape changes, so CURRENT_VERSION stays at 1 — no migration step required.
   *
   * When a future PR changes the persisted shape, bump CURRENT_VERSION and add
   * an ordered step below, e.g.:
   *   if (version < 2) { ...transform the stored blob...; version = 2 }
   */
  migrate(): void {
    if (typeof window === "undefined") return

    const stored = localStorage.getItem(this.STORAGE_VERSION_KEY)
    const version = stored ? Number.parseInt(stored, 10) : 0
    if (Number.isFinite(version) && version >= this.CURRENT_VERSION) return

    // (Add ordered migration steps here as CURRENT_VERSION grows.)

    localStorage.setItem(this.STORAGE_VERSION_KEY, String(this.CURRENT_VERSION))
  }

  saveState(state: GazpachoState): void {
    if (typeof window === "undefined") return

    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state))
    } catch (error) {
      console.warn("Failed to save state to localStorage:", error)
    }
  }

  loadState(): Partial<GazpachoState> | null {
    if (typeof window === "undefined") return null

    let saved: string | null
    try {
      saved = localStorage.getItem(this.STORAGE_KEY)
    } catch (error) {
      console.warn("Failed to load state from localStorage:", error)
      return null
    }

    if (!saved) return null

    let parsed: unknown
    try {
      parsed = JSON.parse(saved)
    } catch (error) {
      console.warn("Failed to parse stored state; ignoring corrupt payload:", error)
      return null
    }

    return validateState(parsed)
  }

  /** Whether this visitor has already tapped "I've Made It!" (gates the counter). */
  getUserMadeIt(): boolean {
    if (typeof window === "undefined") return false
    return localStorage.getItem(this.USER_MADE_IT_KEY) === "true"
  }

  /** Mark this visitor as having made the recipe, so the counter can't be re-incremented. */
  setUserMadeIt(): void {
    if (typeof window === "undefined") return
    localStorage.setItem(this.USER_MADE_IT_KEY, "true")
  }

  incrementGlobalCounter(): number {
    if (typeof window === "undefined") return 0

    const current = Number.parseInt(localStorage.getItem("gazpacho-global-counter") || "0")
    const newCount = current + 1
    localStorage.setItem("gazpacho-global-counter", newCount.toString())
    return newCount
  }

  getGlobalCounter(): number {
    if (typeof window === "undefined") return 0

    return Number.parseInt(localStorage.getItem("gazpacho-global-counter") || "0")
  }
}
