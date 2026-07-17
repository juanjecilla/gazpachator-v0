import { test, expect, type Page } from "@playwright/test"
import { goHome } from "./helpers"

const RATIO_NAME = "Test Ratio"

async function openModal(page: Page): Promise<void> {
  await page.getByTestId("custom-ratios-trigger").click()
  await expect(page.getByTestId("ratio-name-input")).toBeVisible()
}

async function saveRatio(page: Page, name: string): Promise<void> {
  await openModal(page)
  await page.getByTestId("ratio-name-input").fill(name)
  await page.getByTestId("save-ratio-button").click()
  // Modal closes on save.
  await expect(page.getByTestId("ratio-name-input")).toBeHidden()
}

test.describe("Custom ratios", () => {
  test.beforeEach(async ({ page }) => {
    await goHome(page)
  })

  test("saving a named ratio lists it in the modal and survives a reload", async ({ page }) => {
    await saveRatio(page, RATIO_NAME)

    await openModal(page)
    await expect(page.getByTestId(`load-ratio-${RATIO_NAME}`)).toBeVisible()

    await page.reload()
    await page.getByTestId("theme-toggle").waitFor({ state: "visible" })

    await openModal(page)
    await expect(page.getByTestId(`load-ratio-${RATIO_NAME}`)).toBeVisible()
  })

  test("deleting a custom ratio removes it for good (regression for the delete bug)", async ({
    page,
  }) => {
    await saveRatio(page, RATIO_NAME)

    await openModal(page)
    await expect(page.getByTestId(`load-ratio-${RATIO_NAME}`)).toBeVisible()
    await page.getByTestId(`delete-ratio-${RATIO_NAME}`).click()
    await expect(page.getByTestId(`load-ratio-${RATIO_NAME}`)).toBeHidden()

    // The fix in PR #2 makes the deletion persist through a reload.
    await page.reload()
    await page.getByTestId("theme-toggle").waitFor({ state: "visible" })

    await openModal(page)
    await expect(page.getByTestId(`load-ratio-${RATIO_NAME}`)).toHaveCount(0)
    // The built-in ratio is still there.
    await expect(page.getByTestId("load-ratio-Juanje's Original")).toBeVisible()
  })
})
