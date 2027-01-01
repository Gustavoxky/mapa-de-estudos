import type { NextConfig } from "next";

/** Com RAIZ (ex.: "/mapa-de-estudos"), gera em out/ o site estático do GitHub Pages; sem ela, o app do Next.js. */
const RAIZ = process.env.RAIZ ?? "";

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: { position: "bottom-right" }, // à esquerda cobriria o player
  env: { RAIZ, AUDIO: process.env.AUDIO ?? `${RAIZ}/audio` },
  // route.local.ts só vira rota fora do site estático, que não aceita POST nem deve conter a API local
  pageExtensions: RAIZ ? ["tsx", "ts"] : ["local.ts", "tsx", "ts"],
  ...(process.env.PACOTE && { output: "standalone" as const }), // ferramentas/pacote/empacotar.mjs
  ...(RAIZ ? { output: "export", basePath: RAIZ, trailingSlash: true } : { headers: async () => [{
    source: "/:caminho*",
    headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ],
  }] }),
};

export default config;
