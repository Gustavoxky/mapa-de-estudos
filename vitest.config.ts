import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: { include: ["{app,modulos}/**/*.test.{ts,tsx}"], environment: "node", setupFiles: ["testes/preparar.ts"] },
});
