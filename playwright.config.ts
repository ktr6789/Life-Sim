import { defineConfig } from "@playwright/test";
const port = process.env.YEARS_TEST_PORT;
export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.pw.ts",
  use: {
    channel: "chrome",
    baseURL: `http://127.0.0.1:${port || 4173}/Life-Sim/`,
    viewport: { width: 360, height: 760 },
    // Start inside a life. title.pw.ts covers the opening screen.
    storageState: {
      cookies: [],
      origins: [
        {
          origin: `http://127.0.0.1:${port || 4173}`,
          localStorage: [{ name: "years-title", value: "off" }],
        },
      ],
    },
  },
  webServer: port
    ? undefined
    : {
        command:
          "npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --base /Life-Sim/",
        url: "http://127.0.0.1:4173/Life-Sim/",
        reuseExistingServer: true,
      },
});
