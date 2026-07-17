import { test, expect, type Page } from "@playwright/test"
import { goHome } from "./helpers"

const RECIPE_NAME = "Summer Batch"

async function saveRecipe(page: Page, name: string): Promise<void> {
  await page.getByTestId("save-recipe-trigger").click()
  await expect(page.getByTestId("recipe-name-input")).toBeVisible()
  await page.getByTestId("recipe-name-input").fill(name)
  await page.getByTestId("save-recipe-button").click()
  await expect(page.getByTestId("recipe-name-input")).toBeHidden()
}

async function reload(page: Page): Promise<void> {
  await page.reload()
  await page.getByTestId("theme-toggle").waitFor({ state: "visible" })
}

test.describe("Recipe history", () => {
  test.beforeEach(async ({ page }) => {
    await goHome(page)
  })

  test("saves, persists across reload, reloads values, toggles favorite and deletes", async ({
    page,
  }) => {
    // Scale the tomato up so the snapshot has a distinctive value.
    await page.getByTestId("ingredient-input-tomato").fill("2500")
    // Blur to commit the change.
    await page.getByTestId("ingredient-input-cucumber").click()

    await saveRecipe(page, RECIPE_NAME)
    await expect(page.getByTestId(`saved-recipe-${RECIPE_NAME}`)).toBeVisible()

    // List persists across a reload.
    await reload(page)
    await expect(page.getByTestId(`saved-recipe-${RECIPE_NAME}`)).toBeVisible()

    // Change the recipe away from the saved value, then load the snapshot back.
    await page.getByTestId("ingredient-input-tomato").fill("800")
    await page.getByTestId("ingredient-input-cucumber").click()
    await expect(page.getByTestId("ingredient-input-tomato")).toHaveValue("800")

    await page.getByTestId(`load-saved-${RECIPE_NAME}`).click()
    await expect(page.getByTestId("ingredient-input-tomato")).toHaveValue("2500")

    // Toggle favorite on and off.
    const favBtn = page.getByTestId(`favorite-${RECIPE_NAME}`)
    await expect(favBtn).toHaveAttribute("aria-pressed", "false")
    await favBtn.click()
    await expect(page.getByTestId(`favorite-${RECIPE_NAME}`)).toHaveAttribute(
      "aria-pressed",
      "true",
    )

    // The favorite survives a reload.
    await reload(page)
    await expect(page.getByTestId(`favorite-${RECIPE_NAME}`)).toHaveAttribute(
      "aria-pressed",
      "true",
    )

    // Delete needs two clicks (arm, then confirm) and removes it for good.
    await page.getByTestId(`delete-saved-${RECIPE_NAME}`).click()
    await page.getByTestId(`delete-saved-${RECIPE_NAME}`).click()
    await expect(page.getByTestId(`saved-recipe-${RECIPE_NAME}`)).toHaveCount(0)
    await expect(page.getByTestId("no-saved-recipes")).toBeVisible()

    await reload(page)
    await expect(page.getByTestId(`saved-recipe-${RECIPE_NAME}`)).toHaveCount(0)
  })
})
