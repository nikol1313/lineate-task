import { defineConfig } from "@playwright/test";

// the app has to be running already (docker compose up --build)
export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://localhost:8081" },
});
