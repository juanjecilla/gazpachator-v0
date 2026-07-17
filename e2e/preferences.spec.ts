import { test, expect } from "@playwright/test"
import { goHome } from "./helpers"

test.describe("Preferences", () => {
  test.beforeEach(async ({ page }) => {
    await goHome(page)
  })

  test("switching language updates the UI text and persists across reload", async ({ page }) => {
    // English baseline.
    await expect(page.getByTestId("export-trigger")).toHaveText(/Export Recipe/)

    await page.getByTestId("language-trigger").click()
    await page.getByTestId("language-es").click()

    // Spanish strings render.
    await expect(page.getByTestId("export-trigger")).toHaveText(/Exportar Receta/)
    await expect(page.getByTestId("made-it-button")).toHaveText(/¡Lo He Hecho!/)

    await page.reload()
    await page.getByTestId("theme-toggle").waitFor({ state: "visible" })

    // Language choice survived the reload.
    await expect(page.getByTestId("export-trigger")).toHaveText(/Exportar Receta/)
  })

  test("theme toggle switches between dark and light", async ({ page }) => {
    const html = page.locator("html")

    // next-themes writes the active theme to the `data-theme` attribute.
    await page.getByTestId("theme-toggle").click()
    await expect(html).toHaveAttribute("data-theme", "dark")

    await page.getByTestId("theme-toggle").click()
    await expect(html).toHaveAttribute("data-theme", "light")
  })
})
