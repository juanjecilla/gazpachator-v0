import { test, expect } from "@playwright/test"
import { goHome } from "./helpers"

// The service worker is registered in production builds only. Locally the e2e
// suite runs against `pnpm dev` (no SW), so these assertions only run in the CI
// serving mode where the built `out/` is served under the /gazpachator-v0
// basePath. They skip gracefully otherwise.
const servingBuild = !!process.env.GITHUB_ACTIONS

test.describe("PWA", () => {
  test.skip(!servingBuild, "SW is production-only; runs in CI serving mode")

  test("exposes a web manifest linked from the document head", async ({ page }) => {
    await goHome(page)

    const manifestHref = await page.locator("link[rel=manifest]").getAttribute("href")
    expect(manifestHref).toBe("/gazpachator-v0/manifest.webmanifest")

    const response = await page.request.get(`http://localhost:3000${manifestHref}`)
    expect(response.ok()).toBeTruthy()
    const manifest = await response.json()
    expect(manifest.name).toContain("Gazpachator")
    expect(manifest.start_url).toBe("./")
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2)
  })

  test("registers a service worker that controls the page", async ({ page }) => {
    await goHome(page)

    await page.waitForFunction(() => navigator.serviceWorker.ready.then(() => true))
    const controlled = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration()
      return { hasReg: !!reg, scope: reg?.scope ?? null }
    })
    expect(controlled.hasReg).toBeTruthy()
    expect(controlled.scope).toContain("/gazpachator-v0/")
  })

  test("serves the app shell offline after the first visit", async ({ page, context }) => {
    await goHome(page)

    // Wait for the SW to activate and take control so the precache is populated.
    await page.waitForFunction(async () => {
      await navigator.serviceWorker.ready
      return !!navigator.serviceWorker.controller
    })

    // Go offline and reload — the SW must serve the cached shell + assets.
    await context.setOffline(true)
    await page.reload()

    await expect(page.getByTestId("theme-toggle")).toBeVisible()
    await expect(page.getByTestId("export-trigger")).toBeVisible()

    await context.setOffline(false)
  })
})
