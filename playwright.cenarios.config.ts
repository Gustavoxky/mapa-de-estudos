import { defineConfig, devices } from "@playwright/test";

const porta = 3112;

/** O roteiro dos cenários cria contêineres de verdade. Usa o build pronto, com a API local ligada. */
export default defineConfig({
  testDir: "e2e",
  testMatch: "cenarios.spec.ts",
  workers: 1,
  timeout: 120_000,
  use: { ...devices["Desktop Chrome"], baseURL: `http://127.0.0.1:${porta}`, channel: "chrome", trace: "retain-on-failure" },
  webServer: { command: `npx next start -H 127.0.0.1 -p ${porta}`, port: porta, reuseExistingServer: false, env: { MAPA_LOCAL: "1" } },
});
