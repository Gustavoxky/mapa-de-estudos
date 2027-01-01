import { fileURLToPath } from "node:url";
import { defineConfig, devices } from "@playwright/test";

const raizDoProjeto = fileURLToPath(new URL("../..", import.meta.url));
const porta = 3112, pacote = process.env.MAPA_PACOTE;

/** O roteiro dos cenários cria contêineres de verdade. Usa o build pronto, com a API local ligada. */
export default defineConfig({
  testDir: ".",
  outputDir: "../../test-results/cenarios",
  fullyParallel: true,
  workers: 2,
  timeout: 120_000,
  use: { ...devices["Desktop Chrome"], baseURL: `http://127.0.0.1:${porta}`, channel: "chrome", trace: "retain-on-failure", screenshot: "only-on-failure" },
  // com MAPA_PACOTE, prova o pacote extraído em vez do build
  webServer: { command: pacote ? `"${pacote}/iniciar.${process.platform === "darwin" ? "command" : "sh"}" --sem-abrir` : `npx next start -H 127.0.0.1 -p ${porta}`, cwd: raizDoProjeto, port: porta, reuseExistingServer: false, env: { MAPA_LOCAL: "1", PORTA: String(porta) } },
});
