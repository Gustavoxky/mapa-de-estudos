// Inicia um pacote extraído, como faria a pessoa, e confere que o app inteiro atende: node ferramentas/pacote/provar.mjs <pasta>
import { spawn, spawnSync } from "node:child_process";
import { request } from "node:http";
import { resolve } from "node:path";

const pasta = resolve(process.argv[2]), porta = 3219, windows = process.platform === "win32";
const env = { ...process.env, PORTA: String(porta), MAPA_SEM_PAUSA: "1" };
const p = windows ? spawn("cmd", ["/c", "iniciar.bat", "--sem-abrir"], { cwd: pasta, env, stdio: "inherit" })
  : spawn(process.platform === "darwin" ? "./iniciar.command" : "./iniciar.sh", ["--sem-abrir"], { cwd: pasta, env, stdio: ["ignore", "inherit", "inherit"], detached: true });
let saiu = false;
p.on("exit", () => { saiu = true; });

// http, e não fetch, para poder mentir no cabeçalho Host
const pedir = (caminho, headers = {}) => new Promise((ok, erro) => {
  request({ host: "127.0.0.1", port: porta, path: caminho, headers }, (r) => {
    let texto = "";
    r.setEncoding("utf8").on("data", (d) => { texto += d; }).on("end", () => ok({ status: r.statusCode, texto }));
  }).on("error", erro).end();
});
const LOCAL = { "x-mapa-local": "1" };
let falhas = 0;
const conferir = (nome, certo, detalhe = "") => { console.log(`${certo ? "ok  " : "ERRO"} ${nome} ${certo ? "" : detalhe}`); if (!certo) falhas++; };
try {
  const comeco = Date.now();
  for (;;) {
    if (saiu || Date.now() - comeco > 60_000) throw new Error("O app não iniciou.");
    if (await pedir("/").then((r) => r.status === 200, () => false)) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  console.log(`Iniciou em ${((Date.now() - comeco) / 1000).toFixed(1)} s`);
  for (const [caminho, trecho] of [["/", "Mapa de estudos"], ["/aulas/engenharia-9", "Quatro armadilhas"], ["/exercicios", "Exercícios"], ["/prs/estorno-parcial", "Estorno parcial"], ["/cenarios/primario-caiu", "O primário caiu"], ["/busca.json", "engenharia-9"], ["/sandbox/motores/python/pyodide.mjs", "pyodide"]]) {
    const r = await pedir(caminho);
    conferir(caminho, r.status === 200 && r.texto.includes(trecho), `resposta ${r.status}`);
  }
  const estilo = /\/_next\/static\/[^"]+\.css/.exec((await pedir("/")).texto)?.[0];
  conferir("estilos", !!estilo && (await pedir(estilo)).status === 200);
  const d = await pedir("/api/local/diagnostico", LOCAL), sistema = { darwin: "macos", win32: "windows", linux: "linux" }[process.platform];
  conferir("diagnóstico", d.status === 200 && JSON.parse(d.texto).sistema === sistema, d.texto);
  console.log(d.texto);
  const v = await pedir("/api/local/versao", LOCAL);
  conferir("versão", v.status === 200 && /^\d+\.\d+\.\d+$/.test(JSON.parse(v.texto).atual), v.texto);
  conferir("recusa endereço de fora", (await pedir("/api/local/diagnostico", { ...LOCAL, host: "mal.example" })).status === 403);
} catch (e) { conferir("início", false, e.message); } finally {
  if (windows) spawnSync("taskkill", ["/pid", String(p.pid), "/t", "/f"]); else try { process.kill(-p.pid, "SIGTERM"); } catch { /* já saiu */ }
}
process.exit(falhas ? 1 : 0);
