import { defineConfig, devices } from "@playwright/test";

const porta = 3111;
const raiz = process.env.RAIZ; // com ela, testa o site estático de out/

// Testa o build de produção: rode "npm run build" antes.
export default defineConfig({
  testDir: "e2e",
  testIgnore: "cenarios.spec.ts", // precisa do Docker: npm run test:cenarios
  fullyParallel: true,
  workers: 4,
  forbidOnly: !!process.env.CI,
  use: { baseURL: `http://127.0.0.1:${porta}`, channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "computador", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "celular", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  webServer: { command: raiz ? `node e2e/pages.mjs ${raiz} ${porta}` : `npx next start -H 127.0.0.1 -p ${porta}`, port: porta, reuseExistingServer: false },
});
