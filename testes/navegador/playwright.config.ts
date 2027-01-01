import { fileURLToPath } from "node:url";
import { defineConfig, devices } from "@playwright/test";

const raizDoProjeto = fileURLToPath(new URL("../..", import.meta.url));
const porta = 3111;
const raiz = process.env.RAIZ; // com ela, testa o site estático de out/

// Testa o build de produção: rode "npm run build" antes.
export default defineConfig({
  testDir: ".",
  outputDir: "../../test-results/navegador",
  fullyParallel: true,
  workers: 4,
  forbidOnly: !!process.env.CI,
  use: { baseURL: `http://127.0.0.1:${porta}`, channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "computador", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "celular", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  webServer: { command: raiz ? `node testes/navegador/pages.mjs ${raiz} ${porta}` : `npx next start -H 127.0.0.1 -p ${porta}`, cwd: raizDoProjeto, port: porta, reuseExistingServer: false },
});
