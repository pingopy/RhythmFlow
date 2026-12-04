import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL: "http://127.0.0.1:8000" },
  webServer: {
    command: "python -m uvicorn app.main:app --port 8000",
    cwd: "../backend",
    url: "http://127.0.0.1:8000/health",
    reuseExistingServer: !process.env.CI,
    env: { RHYTHMFLOW_DB: "e2e-test.db" },
  },
});
