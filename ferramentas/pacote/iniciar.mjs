// Abre o app para uso local: atende só esta máquina, com a API dos cenários ligada, e abre o navegador.
// No pacote, fica ao lado de server.js. No código, usa o último "npm run build".
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url)), noPacote = existsSync(join(aqui, "server.js"));
const pedida = Number(process.env.PORTA) || 3210;

const livre = (porta) => new Promise((r) => {
  const s = createServer().once("error", () => r(false)).once("listening", () => s.close(() => r(true)));
  s.listen(porta, "127.0.0.1");
});
const jaAberto = (porta) => fetch(`http://127.0.0.1:${porta}/api/local/diagnostico`, { headers: { "x-mapa-local": "1" }, signal: AbortSignal.timeout(20_000) })
  .then(async (r) => r.ok && "ferramentas" in await r.json(), () => false);
function abrir(porta) {
  if (process.argv.includes("--sem-abrir")) return;
  const endereco = `http://localhost:${porta}`;
  const [comando, args] = process.platform === "darwin" ? ["open", [endereco]] : process.platform === "win32" ? ["cmd", ["/c", "start", "", endereco]] : ["xdg-open", [endereco]];
  spawn(comando, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}

if (!(await livre(pedida)) && await jaAberto(pedida)) {
  console.log(`O app já está aberto em http://localhost:${pedida}`);
  abrir(pedida);
} else {
  let porta = pedida;
  while (!(await livre(porta))) porta++;
  if (porta !== pedida) console.log(`A porta ${pedida} está ocupada: vou usar a ${porta}. O progresso salvo é separado por porta.`);
  const raiz = noPacote ? aqui : fileURLToPath(new URL("../..", import.meta.url));
  const args = noPacote ? ["server.js"] : ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(porta)];
  const env = { ...process.env, MAPA_LOCAL: "1", NEXT_TELEMETRY_DISABLED: "1", HOSTNAME: "127.0.0.1", PORT: String(porta) };
  const servidor = spawn(process.execPath, args, { cwd: raiz, stdio: ["ignore", "ignore", "inherit"], env });
  for (const sinal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(sinal, () => servidor.kill());
  servidor.on("exit", (codigo) => process.exit(codigo ?? 0));
  while (!(await jaAberto(porta))) await new Promise((r) => setTimeout(r, 200));
  console.log(`\nApp aberto em http://localhost:${porta}\nDeixe esta janela aberta. Para encerrar, feche-a ou aperte Ctrl+C. Os cenários que estiverem no ar continuam até você apagá-los no app.`);
  abrir(porta);
}
