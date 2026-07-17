export type Language = "en" | "es" | "fr" | "de"

// The `en` table is the source of truth for the set of valid translation keys.
// `TranslationKey` is derived from it (below) so that `t()` — and every other
// language table — is checked against exactly these keys at type-check time.
const en = {
  tomato: "Tomato",
  cucumber: "Cucumber",
  greenPepper: "Green Pepper",
  garlic: "Garlic",
  oliveOil: "Extra Virgin Olive Oil",
  salt: "Salt",
  vinegar: "Jerez Vinegar",
  estimatedVolume: "Estimated Volume",
  madeItCounter: "Times Made",
  madeItButton: "I've Made It!",
  customRatios: "Custom Ratios",
  saveRatio: "Save Current Ratio",
  loadRatio: "Load Ratio",
  exportRecipe: "Export Recipe",
  language: "Language",
  theme: "Theme",
  light: "Light",
  dark: "Dark",
}

// Union of every valid key, derived from the `en` table. Passing an unknown
// key to `t()` is a compile error; a missing or misspelled key in any of the
// non-`en` tables below is a compile error too (Record requires all keys).
export type TranslationKey = keyof typeof en

export const translations: Record<Language, Record<TranslationKey, string>> = {
  en,
  es: {
    tomato: "Tomate",
    cucumber: "Pepino",
    greenPepper: "Pimiento Verde",
    garlic: "Ajo",
    oliveOil: "Aceite de Oliva Virgen Extra",
    salt: "Sal",
    vinegar: "Vinagre de Jerez",
    estimatedVolume: "Volumen Estimado",
    madeItCounter: "Veces Preparado",
    madeItButton: "¡Lo He Hecho!",
    customRatios: "Proporciones Personalizadas",
    saveRatio: "Guardar Proporción Actual",
    loadRatio: "Cargar Proporción",
    exportRecipe: "Exportar Receta",
    language: "Idioma",
    theme: "Tema",
    light: "Claro",
    dark: "Oscuro",
  },
  fr: {
    tomato: "Tomate",
    cucumber: "Concombre",
    greenPepper: "Poivron Vert",
    garlic: "Ail",
    oliveOil: "Huile d'Olive Extra Vierge",
    salt: "Sel",
    vinegar: "Vinaigre de Xérès",
    estimatedVolume: "Volume Estimé",
    madeItCounter: "Fois Préparé",
    madeItButton: "Je l'ai Fait!",
    customRatios: "Proportions Personnalisées",
    saveRatio: "Sauvegarder la Proportion Actuelle",
    loadRatio: "Charger la Proportion",
    exportRecipe: "Exporter la Recette",
    language: "Langue",
    theme: "Thème",
    light: "Clair",
    dark: "Sombre",
  },
  de: {
    tomato: "Tomate",
    cucumber: "Gurke",
    greenPepper: "Grüne Paprika",
    garlic: "Knoblauch",
    oliveOil: "Extra Natives Olivenöl",
    salt: "Salz",
    vinegar: "Jerez-Essig",
    estimatedVolume: "Geschätztes Volumen",
    madeItCounter: "Mal Zubereitet",
    madeItButton: "Ich habe es gemacht!",
    customRatios: "Benutzerdefinierte Verhältnisse",
    saveRatio: "Aktuelles Verhältnis Speichern",
    loadRatio: "Verhältnis Laden",
    exportRecipe: "Rezept Exportieren",
    language: "Sprache",
    theme: "Design",
    light: "Hell",
    dark: "Dunkel",
  },
}
