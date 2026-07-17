"use client"

import { GazpachoProvider } from "@/contexts/gazpacho-context"
import { ThemeProvider } from "@/components/theme-provider"
import { IngredientEditor } from "@/components/ingredient-editor"
import { StatsPanel } from "@/components/stats-panel"
import { CustomRatioModal } from "@/components/custom-ratio-modal"
import { ProportionEditor } from "@/components/proportion-editor"
import { ExportButton } from "@/components/export-button"
import { PrintButton } from "@/components/print-button"
import { RecipeHistoryPanel } from "@/components/recipe-history-panel"
import { LanguageSelector } from "@/components/language-selector"
import { ThemeSwitcher } from "@/components/theme-switcher"
import { KoFiButton } from "@/components/ko-fi-button"
import { PwaUpdatePrompt } from "@/components/pwa-update-prompt"
import { ScrollText } from "lucide-react"

export default function Home() {
  return (
    <ThemeProvider>
      <GazpachoProvider>
        <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-amber-950 dark:via-orange-950 dark:to-yellow-950">
          {/* Parchment texture overlay */}
          <div
            className="absolute inset-0 opacity-10 print:hidden"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23000' fillOpacity='0.1'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3Ccircle cx='27' cy='27' r='1'/%3E%3Ccircle cx='47' cy='47' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />

          <div className="relative z-10 container mx-auto max-w-4xl px-4 py-8">
            {/* Header */}
            <header className="mb-12 text-center">
              <div className="mb-4 flex items-center justify-center gap-3">
                <ScrollText className="h-8 w-8 text-amber-700 dark:text-amber-300" />
                <h1 className="font-serif text-4xl font-bold text-amber-900 md:text-5xl dark:text-amber-100">
                  Gazpacho Alquímico
                </h1>
              </div>
              <p className="font-serif text-lg text-amber-700 italic dark:text-amber-300">
                {"Juanje's Golden Ratio • Ancient Recipe Calculator"}
              </p>

              {/* Controls */}
              <div className="mt-6 flex items-center justify-center gap-4 print:hidden">
                <LanguageSelector />
                <ThemeSwitcher />
                <KoFiButton />
              </div>
            </header>

            {/* Main Content */}
            <div className="grid gap-8 lg:grid-cols-3 print:block">
              {/* Recipe Editor */}
              <div className="lg:col-span-2">
                <div className="rounded-lg border-2 border-amber-200 bg-white/80 shadow-xl backdrop-blur-sm dark:border-amber-800 dark:bg-amber-950/80">
                  <div className="border-b border-amber-200 p-6 dark:border-amber-800">
                    <h2 className="font-serif text-2xl font-bold text-amber-900 dark:text-amber-100">
                      Recipe Proportions
                    </h2>
                    <p className="mt-2 text-amber-700 dark:text-amber-300">
                      Adjust any ingredient to maintain perfect harmony
                    </p>
                  </div>
                  <div className="p-6">
                    <IngredientEditor />
                  </div>
                </div>
              </div>

              {/* Stats & Controls */}
              <div className="space-y-6">
                <StatsPanel />
                <div className="space-y-4 print:hidden">
                  <ProportionEditor />
                  <CustomRatioModal />
                  <ExportButton />
                  <PrintButton />
                </div>
                <RecipeHistoryPanel />
              </div>
            </div>

            {/* Footer with Ko-fi attribution */}
            <footer className="mt-16 text-center print:hidden">
              <div className="rounded-lg border border-amber-200 bg-white/60 p-6 backdrop-blur-sm dark:border-amber-800 dark:bg-amber-950/60">
                <p className="mb-4 font-serif text-amber-700 dark:text-amber-300">
                  {"Created with ❤️ using Juanje's traditional Gazpacho recipe"}
                </p>
                <div className="flex items-center justify-center gap-4">
                  <span className="font-serif text-sm text-amber-600 dark:text-amber-400">
                    Enjoying this calculator?
                  </span>
                  <KoFiButton />
                </div>
              </div>
            </footer>
          </div>
        </div>
        <PwaUpdatePrompt />
      </GazpachoProvider>
    </ThemeProvider>
  )
}
