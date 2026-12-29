// Copia os motores do sandbox para public/, onde o navegador os busca só quando alguém clica em Executar.
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

const destino = "public/sandbox/motores";
mkdirSync(`${destino}/python`, { recursive: true });
mkdirSync(`${destino}/postgres`, { recursive: true });

const pyodide = "node_modules/pyodide";
for (const f of ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"])
  copyFileSync(`${pyodide}/${f}`, `${destino}/python/${f}`);

const pglite = "node_modules/@electric-sql/pglite/dist";
for (const f of readdirSync(pglite).filter((f) => /^(index|initdb|pglite|chunk-\w+)\.(js|wasm|data)$/.test(f)))
  copyFileSync(`${pglite}/${f}`, `${destino}/postgres/${f}`);

// O numpy não vem no pacote: baixa a versão exata do índice do Pyodide e confere o resumo.
const { version } = JSON.parse(readFileSync(`${pyodide}/package.json`, "utf8"));
const { file_name: arquivo, sha256 } = JSON.parse(readFileSync(`${pyodide}/pyodide-lock.json`, "utf8")).packages.numpy;
const roda = `${destino}/python/${arquivo}`;
const resumo = (b) => createHash("sha256").update(b).digest("hex");
if (!existsSync(roda) || resumo(readFileSync(roda)) !== sha256) {
  try {
    const r = await fetch(`https://cdn.jsdelivr.net/pyodide/v${version}/full/${arquivo}`);
    const bytes = Buffer.from(await r.arrayBuffer());
    if (!r.ok || resumo(bytes) !== sha256) throw new Error(`resposta ${r.status} ou resumo diferente`);
    writeFileSync(roda, bytes);
  } catch (e) {
    console.warn(`Sandbox sem numpy: ${e.message}`);
  }
}
