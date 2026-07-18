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
    const body = page.locator("body")

    const lightBackground = await body.evaluate((el) => getComputedStyle(el).backgroundColor)

    // next-themes toggles the `dark` class on <html>, which drives the
    // dark: Tailwind variant and CSS custom properties in globals.css — so
    // this asserts an actual rendered color change, not just the class/
    // attribute bookkeeping (a regression test for a bug where the class
    // was never applied and the app silently stayed light).
    await page.getByTestId("theme-toggle").click()
    await expect(html).toHaveClass(/dark/)
    await expect(body).not.toHaveCSS("background-color", lightBackground)

    const darkBackground = await body.evaluate((el) => getComputedStyle(el).backgroundColor)

    await page.getByTestId("theme-toggle").click()
    await expect(html).not.toHaveClass(/dark/)
    await expect(body).toHaveCSS("background-color", lightBackground)
    await expect(body).not.toHaveCSS("background-color", darkBackground)
  })

  test("dark theme persists across reload", async ({ page }) => {
    const html = page.locator("html")
    const body = page.locator("body")

    const lightBackground = await body.evaluate((el) => getComputedStyle(el).backgroundColor)

    await page.getByTestId("theme-toggle").click()
    await expect(html).toHaveClass(/dark/)

    await page.reload()
    await page.getByTestId("theme-toggle").waitFor({ state: "visible" })

    await expect(html).toHaveClass(/dark/)
    await expect(body).not.toHaveCSS("background-color", lightBackground)
  })
})
