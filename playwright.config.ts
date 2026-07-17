import { defineConfig, devices } from "@playwright/test"

// In CI (GitHub Actions) we exercise the real static export served under the
// production `basePath` (/gazpachator-v0). Locally we just run `pnpm dev`,
// which serves the app at the root with no basePath.
const isCI = !!process.env.GITHUB_ACTIONS

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  reporter: isCI ? [["html", { open: "never" }], ["list"]] : "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    // CI: copy the pre-built `out/` under the /gazpachator-v0 basePath and serve
    // it statically so the production asset prefix is genuinely exercised.
    // Local: the Next dev server (no basePath).
    command: isCI
      ? "rm -rf .e2e-site && mkdir -p .e2e-site/gazpachator-v0 && cp -r out/. .e2e-site/gazpachator-v0/ && pnpm exec serve .e2e-site -l 3000"
      : "pnpm dev",
    url: isCI ? "http://localhost:3000/gazpachator-v0/" : "http://localhost:3000",
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
})
