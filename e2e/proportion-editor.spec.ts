import { test, expect, type Page } from "@playwright/test"
import { goHome } from "./helpers"

const PRESET_NAME = "Percent Preset"

async function enableCustomMode(page: Page): Promise<void> {
  await page.getByTestId("use-custom-proportions-toggle").check()
  await expect(page.getByTestId("proportion-input-cucumber")).toBeVisible()
}

async function savePreset(page: Page, name: string): Promise<void> {
  await page.getByTestId("custom-ratios-trigger").click()
  await page.getByTestId("ratio-name-input").fill(name)
  await page.getByTestId("save-ratio-button").click()
  await expect(page.getByTestId("ratio-name-input")).toBeHidden()
}

test.describe("Proportion editor", () => {
  test.beforeEach(async ({ page }) => {
    await goHome(page)
  })

  test("enable custom mode, edit a percent, and amounts recalculate live", async ({ page }) => {
    await enableCustomMode(page)

    // Tomato stays the fixed 100% base.
    await expect(page.getByTestId("proportion-tomato-base")).toContainText("100%")

    await page.getByTestId("proportion-input-cucumber").fill("50")

    // 50% of the 1000 g tomato base.
    await expect(page.getByTestId("ingredient-input-cucumber")).toHaveValue("500")
  })

  test("save a preset with edited proportions, reload, load it back, then reset", async ({
    page,
  }) => {
    await enableCustomMode(page)
    await page.getByTestId("proportion-input-cucumber").fill("60")
    await expect(page.getByTestId("ingredient-input-cucumber")).toHaveValue("600")

    // Capture the edited proportions as a named preset.
    await savePreset(page, PRESET_NAME)

    // Reload, then switch to the built-in ratio to move away from the edit.
    await page.reload()
    await page.getByTestId("theme-toggle").waitFor({ state: "visible" })

    await page.getByTestId("custom-ratios-trigger").click()
    await page.getByTestId("load-ratio-Juanje's Original").click()
    await expect(page.getByTestId("ingredient-input-cucumber")).toHaveValue("333")

    // Load the preset back — the 60% cucumber proportion is restored.
    await page.getByTestId("custom-ratios-trigger").click()
    await page.getByTestId(`load-ratio-${PRESET_NAME}`).click()
    await expect(page.getByTestId("ingredient-input-cucumber")).toHaveValue("600")

    // The editor reflects the restored percentage.
    await enableCustomMode(page)
    await expect(page.getByTestId("proportion-input-cucumber")).toHaveValue("60")

    // Reset returns to the default proportions.
    await page.getByTestId("reset-proportions-button").click()
    await expect(page.getByTestId("ingredient-input-cucumber")).toHaveValue("333")
  })
})
