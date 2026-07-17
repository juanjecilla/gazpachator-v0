import type { Page } from "@playwright/test"

// In CI the static export is served under the production basePath; locally the
// dev server serves at the root. `baseURL` is the origin in both cases, so the
// specs navigate to this app-relative path.
export const APP_PATH = process.env.GITHUB_ACTIONS ? "/gazpachator-v0/" : "/"

// Navigate to the app and wait for it to hydrate (the theme toggle only mounts
// client-side, so it is a good hydration signal).
export async function goHome(page: Page): Promise<void> {
  await page.goto(APP_PATH)
  await page.getByTestId("theme-toggle").waitFor({ state: "visible" })
}
