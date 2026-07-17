import { test, expect } from "@playwright/test"
import { goHome } from "./helpers"

test.describe("Made-it counter", () => {
  test.beforeEach(async ({ page }) => {
    await goHome(page)
  })

  test("increments once, then disables and persists across reload", async ({ page }) => {
    const count = page.getByTestId("made-it-count")
    const button = page.getByTestId("made-it-button")

    await expect(count).toHaveText("0")
    await expect(button).toBeEnabled()

    await button.click()

    // One increment, then gated: the button disables (one per visitor).
    await expect(count).toHaveText("1")
    await expect(button).toBeDisabled()

    await page.reload()
    await page.getByTestId("theme-toggle").waitFor({ state: "visible" })

    // Both the count and the gated state survive the reload.
    await expect(page.getByTestId("made-it-count")).toHaveText("1")
    await expect(page.getByTestId("made-it-button")).toBeDisabled()
  })
})
