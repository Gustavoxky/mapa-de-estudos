// Inicia o app para uso local: instala e gera só o que falta, atende apenas esta máquina e abre o navegador.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PASTA = dirname(dirname(fileURLToPath(import.meta.url)));
const FONTES = ["app", "cenarios", "componentes", "conteudo", "lib", "public/sandbox/base.sql", "next.config.ts", "package-lock.json"];
const MARCA = ".next/mapa-local";

const quando = (caminho) => statSync(caminho, { throwIfNoEntry: false })?.mtimeMs ?? 0;
/** A mudança mais recente em um arquivo ou em qualquer coisa dentro de uma pasta. */
export function maisNovo(caminho) {
  const info = statSync(caminho, { throwIfNoEntry: false });
  if (!info) return 0;
  if (!info.isDirectory()) return info.mtimeMs;
  return Math.max(0, ...readdirSync(caminho).map((f) => maisNovo(join(caminho, f))));
}
export const precisaInstalar = (pasta) => quando(join(pasta, "node_modules/.package-lock.json")) < quando(join(pasta, "package-lock.json"));
/** O site estático e os testes também escrevem em .next: só vale o que este arquivo gerou e ninguém refez. */
export function precisaGerar(pasta) {
  const marca = join(pasta, MARCA), id = join(pasta, ".next/BUILD_ID");
  if (!existsSync(marca) || !existsSync(id) || readFileSync(marca, "utf8") !== readFileSync(id, "utf8")) return true;
  return FONTES.some((f) => maisNovo(join(pasta, f)) > quando(marca));
}

const livre = (porta) => new Promise((r) => {
  const s = createServer().once("error", () => r(false)).once("listening", () => s.close(() => r(true)));
  s.listen(porta, "127.0.0.1");
});
const jaAberto = (porta) => fetch(`http://127.0.0.1:${porta}/api/local/diagnostico`, { headers: { "x-mapa-local": "1" }, signal: AbortSignal.timeout(5000) })
  .then(async (r) => r.ok && "ferramentas" in await r.json(), () => false);
function abrir(endereco) {
  if (process.argv.includes("--sem-abrir")) return;
  const [comando, args] = process.platform === "darwin" ? ["open", [endereco]] : process.platform === "win32" ? ["cmd", ["/c", "start", "", endereco]] : ["xdg-open", [endereco]];
  spawn(comando, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}

async function iniciar() {
  const pronto = existsSync(join(PASTA, "app/server.js")); // no pacote, o app já vem gerado
  process.chdir(PASTA);
  const env = { ...process.env, MAPA_LOCAL: "1", NEXT_TELEMETRY_DISABLED: "1" };
  delete env.RAIZ;
  const passo = (texto, comando, args, opcoes = {}) => {
    console.log(`\n${texto}`);
    const { status } = spawnSync(comando, args, { stdio: "inherit", env, ...opcoes });
    if (status !== 0) { console.error("\nNão deu certo. A mensagem acima diz o motivo."); process.exit(1); }
  };

  const pedida = Number(process.env.PORTA) || 3210;
  if (!(await livre(pedida)) && await jaAberto(pedida)) {
    console.log(`O app já está aberto em http://localhost:${pedida}`);
    return abrir(`http://localhost:${pedida}`);
  }
  let porta = pedida;
  while (!(await livre(porta))) porta++;
  if (porta !== pedida) console.log(`A porta ${pedida} está ocupada: vou usar a ${porta}. O progresso salvo é separado por porta.`);

  // no Windows, npm é um .cmd e só abre por um shell; o texto é fixo
  if (!pronto && precisaInstalar(PASTA)) passo("Instalando as dependências (só na primeira vez)…", "npm install --no-audit --no-fund", [], { shell: true });
  const next = "node_modules/next/dist/bin/next";
  if (!pronto && precisaGerar(PASTA)) {
    passo("Preparando o sandbox…", process.execPath, ["sandbox/preparar.mjs"]);
    passo("Gerando o app…", process.execPath, [next, "build"]);
    writeFileSync(MARCA, readFileSync(".next/BUILD_ID"));
  }
  const args = pronto ? [join(PASTA, "app/server.js")] : [next, "start", "-H", "127.0.0.1", "-p", String(porta)];
  const servidor = spawn(process.execPath, args, { stdio: ["ignore", "ignore", "inherit"], env: { ...env, HOSTNAME: "127.0.0.1", PORT: String(porta) } });
  for (const sinal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(sinal, () => servidor.kill());
  servidor.on("exit", (codigo) => process.exit(codigo ?? 0));
  while (!(await jaAberto(porta))) await new Promise((r) => setTimeout(r, 200));
  console.log(`\nApp aberto em http://localhost:${porta}\nDeixe esta janela aberta. Para encerrar, feche-a ou aperte Ctrl+C. Os cenários que estiverem no ar continuam até você apagá-los no app.`);
  abrir(`http://localhost:${porta}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await iniciar();
