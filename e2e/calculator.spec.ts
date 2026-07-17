import { test, expect } from "@playwright/test"
import { goHome } from "./helpers"

test.describe("Calculator", () => {
  test.beforeEach(async ({ page }) => {
    await goHome(page)
  })

  test("loads with its title and the 7 default ingredients", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1, name: "Gazpacho Alquímico" })).toBeVisible()

    const inputs = page.locator('[data-testid^="ingredient-input-"]')
    await expect(inputs).toHaveCount(7)

    // The default recipe's base ingredient.
    await expect(page.getByTestId("ingredient-input-tomato")).toHaveValue("1000")
  })

  test("rescales the other ingredients proportionally when one amount changes", async ({
    page,
  }) => {
    // Doubling the tomato (1000 -> 2000) should double every other ingredient.
    await page.getByTestId("ingredient-input-tomato").fill("2000")

    await expect(page.getByTestId("ingredient-input-cucumber")).toHaveValue("666") // 333 * 2
    await expect(page.getByTestId("ingredient-input-greenPepper")).toHaveValue("334") // 167 * 2
    await expect(page.getByTestId("ingredient-input-oliveOil")).toHaveValue("30") // 15 * 2
  })
})
