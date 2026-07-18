import { test, expect } from "@playwright/test"
import { goHome } from "./helpers"

test.describe("OG meta + favicon", () => {
  test.beforeEach(async ({ page }) => {
    await goHome(page)
  })

  test("exposes an emoji favicon alongside the PWA icon chain", async ({ page }) => {
    const icons = page.locator('link[rel="icon"]')
    await expect(icons).toHaveCount(4)

    // The emoji favicon is an inline SVG data URI and takes priority for
    // browsers that support SVG favicons; the ico/png chain (from the PWA
    // port) stays in place for everything else.
    const svgFavicon = icons.first()
    await expect(svgFavicon).toHaveAttribute("type", "image/svg+xml")
    const href = await svgFavicon.getAttribute("href")
    expect(href).toContain("data:image/svg+xml")
    expect(href).toContain("🍅")
  })

  test("carries OpenGraph and Twitter card tags with an absolute, prefixed image url", async ({
    page,
  }) => {
    const ogTitle = await page.locator('meta[property="og:title"]').getAttribute("content")
    expect(ogTitle).toBe("Gazpachator — Juanje's Gazpacho Calculator")

    const ogType = await page.locator('meta[property="og:type"]').getAttribute("content")
    expect(ogType).toBe("website")

    const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content")
    expect(ogImage).toBe("https://juanjecilla.github.io/gazpachator-v0/og-image.png")

    const twitterCard = await page.locator('meta[name="twitter:card"]').getAttribute("content")
    expect(twitterCard).toBe("summary_large_image")

    const twitterImage = await page.locator('meta[name="twitter:image"]').getAttribute("content")
    expect(twitterImage).toBe("https://juanjecilla.github.io/gazpachator-v0/og-image.png")
  })
})
