import { test, expect } from "@playwright/test"
import { goHome } from "./helpers"

test.describe("Export", () => {
  test.beforeEach(async ({ page }) => {
    // Force the clipboard fallback (no Web Share) and capture what gets copied.
    await page.addInitScript(() => {
      const nav = navigator as unknown as {
        share?: unknown
        clipboard: { writeText(text: string): Promise<void> }
      }
      const win = window as unknown as { __copied: string }
      win.__copied = ""
      Object.defineProperty(nav, "share", { configurable: true, value: undefined })
      Object.defineProperty(nav, "clipboard", {
        configurable: true,
        value: {
          writeText: (text: string) => {
            win.__copied = text
            return Promise.resolve()
          },
        },
      })
    })
    await goHome(page)
  })

  test("share fallback copies the recipe with the scaled amounts", async ({ page }) => {
    // Scale the recipe so the export reflects the new amounts.
    await page.getByTestId("ingredient-input-tomato").fill("2000")
    await expect(page.getByTestId("ingredient-input-cucumber")).toHaveValue("666")

    await page.getByTestId("export-trigger").click()
    await page.getByTestId("export-share").click()

    const copied = await page.evaluate(() => (window as unknown as { __copied: string }).__copied)
    expect(copied).toContain("Gazpacho Recipe")
    expect(copied).toContain("2000g tomato")
    expect(copied).toContain("666g cucumber")
  })
})
