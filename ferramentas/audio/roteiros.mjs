// Escreve em JSON o roteiro falado de cada aula, para ferramentas/audio/gerar.py.
import { writeFileSync } from "node:fs";
import { createServer } from "vite";

const raiz = new URL("../..", import.meta.url).pathname;
const vite = await createServer({ root: raiz, configFile: false, logLevel: "error", appType: "custom",
  resolve: { alias: { "@": raiz } }, server: { middlewareMode: true, hmr: false, ws: false } });
const { trilhas, EM_INGLES } = await vite.ssrLoadModule("/modulos/aulas/conteudo.ts");
const { roteiro } = await vite.ssrLoadModule("/modulos/aulas/narracao.ts");
const aulas = trilhas.flatMap((t) => t.aulas.map((a, i) => ({ id: a.id, trechos: roteiro(a, t.nome, i + 1, EM_INGLES.has(t.id)) })));
writeFileSync(process.argv[2], JSON.stringify(aulas));
await vite.close();
