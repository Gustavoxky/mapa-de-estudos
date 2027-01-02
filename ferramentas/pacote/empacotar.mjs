// Gera pacotes/mapa-de-estudos-<sistema>.zip: o app pronto e o Node dentro, sem nada para instalar. Roda em macOS ou Linux.
import { execFile, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

process.chdir(fileURLToPath(new URL("../..", import.meta.url)));
const SITE = "https://gustavoxky.github.io/mapa-de-estudos";
const NODE = "v24.19.0";
// de https://nodejs.org/dist/v24.19.0/SHASUMS256.txt; troque junto com a versão
const SISTEMAS = {
  "macos-arm64": ["darwin-arm64", "8294b7aa9b03997481c06babf1e8b270c859358f27da57a11509afe537ac381d"],
  "macos-x64": ["darwin-x64", "d1b5e999db158c62fe8f7267a4476b035d8bd93b1a605bac24a3f0dd166e3316"],
  "linux-x64": ["linux-x64", "f625d97cd707df4ff96254916fbc5ff014f09c09effe5a1e0ca8f6d41a8789d4"],
  "linux-arm64": ["linux-arm64", "d28c8a5bf0a808f0ed434a1dce8c54ae98f0371c0bd86ac58abc613f73e6643f"],
  "windows-x64": ["win-x64", "3602f2bb1a10f2cbab4c36886218a33c1ab3db87290e73b033c46c77147d0237"],
};
const pedidos = process.argv.slice(2);
const alvos = pedidos.length ? pedidos : Object.keys(SISTEMAS);
for (const a of alvos) if (!SISTEMAS[a]) throw new Error(`Sistema desconhecido: ${a}. Há: ${Object.keys(SISTEMAS).join(", ")}.`);

const resumo = (b) => createHash("sha256").update(b).digest("hex");
const executar = (comando, args, opcoes = {}) => execFileSync(comando, args, { stdio: "inherit", ...opcoes });
const GUARDADO = ".next/cache/node", MONTAGEM = "pacotes/montagem";
rmSync(MONTAGEM, { recursive: true, force: true });
mkdirSync(GUARDADO, { recursive: true });
mkdirSync(MONTAGEM, { recursive: true });

/** O executável do Node do sistema pedido, conferido. */
async function node(alvo) {
  const [nome, esperado] = SISTEMAS[alvo], janela = nome === "win-x64";
  const arquivo = janela ? "win-x64/node.exe" : `node-${NODE}-${nome}.tar.gz`;
  const guardado = join(GUARDADO, `${NODE}-${nome}`);
  if (!existsSync(guardado) || resumo(readFileSync(guardado)) !== esperado) {
    const r = await fetch(`https://nodejs.org/dist/${NODE}/${arquivo}`);
    const bytes = Buffer.from(await r.arrayBuffer());
    if (!r.ok || resumo(bytes) !== esperado) throw new Error(`Node para ${alvo}: resposta ${r.status} ou resumo diferente do fixado.`);
    writeFileSync(guardado, bytes);
  }
  if (janela) return guardado;
  const pasta = join(MONTAGEM, `node-${nome}`);
  mkdirSync(pasta);
  executar("tar", ["xzf", guardado, "-C", pasta, "--strip-components=2", `node-${NODE}-${nome}/bin/node`]);
  return join(pasta, "node");
}

// Os áudios ficam no site; o pacote leva só o índice deles. Sem internet agora, o pacote sai sem o player.
const indice = join(MONTAGEM, "audios.json");
writeFileSync(indice, await fetch(`${SITE}/audio/indice.json`).then(async (r) => (r.ok ? JSON.stringify(await r.json()) : "{}"), () => "{}"));
const env = { ...process.env, PACOTE: "1", AUDIO: `${SITE}/audio`, AUDIO_INDICE: indice, NEXT_TELEMETRY_DISABLED: "1" };
delete env.RAIZ;
executar(process.execPath, ["ferramentas/preparar-sandbox.mjs"]);
executar(process.execPath, ["node_modules/next/dist/bin/next", "build"], { env });

const base = join(MONTAGEM, "base");
// Só o que o servidor usa: os caminhos montados em modulos/ fazem o Next.js incluir a pasta inteira do projeto.
for (const f of ["server.js", "package.json", "node_modules", "conteudo/aulas", "conteudo/exercicios.md", "conteudo/prs", ".next"])
  cpSync(join(".next/standalone", f), join(base, "app", f), { recursive: true, dereference: true, filter: (de) => !/standalone[\\/]\.next[\\/](cache|dev)([\\/]|$)/.test(de) });
cpSync(".next/static", join(base, "app/.next/static"), { recursive: true });
cpSync("public", join(base, "app/public"), { recursive: true, filter: (f) => !/^public[\\/]audio/.test(f) });
cpSync("modulos/cenarios/ambientes", join(base, "app/modulos/cenarios/ambientes"), { recursive: true });
rmSync(join(base, "app/node_modules/@img"), { recursive: true, force: true }); // imagens não são convertidas, e isto só serve ao sistema de quem gerou
cpSync("ferramentas/pacote/iniciar.mjs", join(base, "app/iniciar.mjs"));
cpSync("LICENSE", join(base, "LICENSE"));
for (const f of ["laboratorios", "pesquisa"]) cpSync(join("conteudo", f), join(base, "conteudo", f), { recursive: true, filter: (de) => !de.includes("__pycache__") }); // as aulas mandam abri-las

// Um link simbólico apontaria para a máquina que gerou o pacote, e nem todo sistema consegue extraí-lo.
const links = readdirSync(base, { recursive: true, withFileTypes: true }).filter((f) => f.isSymbolicLink());
if (links.length) throw new Error(`O pacote não pode ter links simbólicos: ${links.map((f) => join(f.parentPath, f.name)).join(", ")}`);

const leia = (abrir) => `Mapa de estudos\n\n1. Abra ${abrir}.\n2. O app aparece no navegador, em http://localhost:3210.\n3. Deixe a janela preta aberta enquanto usa. Para encerrar, feche-a.\n\nA pasta conteudo tem os laboratorios e a pesquisa usados pelas aulas. Onde a aula diz ~/esturos, use esta pasta.\nPara subir as maquinas de teste, instale o Docker: https://docs.docker.com/get-started/get-docker/\nCodigo: https://github.com/Gustavoxky/mapa-de-estudos\nLicencas de uso: arquivo LICENSE.\nO Node.js incluido tem licenca propria: https://github.com/nodejs/node/blob/${NODE}/LICENSE\n`;
const SH = '#!/bin/sh\ncd "$(dirname "$0")" || exit 1\n./node app/iniciar.mjs "$@" || { [ -t 0 ] && { echo; echo "Aperte Enter para fechar."; read -r _; }; exit 1; }\n';
const BAT = '@echo off\r\nchcp 65001 >nul\r\ntitle Mapa de estudos\r\ncd /d "%~dp0"\r\nnode.exe app\\iniciar.mjs %*\r\nif errorlevel 1 if "%MAPA_SEM_PAUSA%"=="" pause\r\n';

const somas = await Promise.all(alvos.map(async (alvo) => {
  const lugar = join(MONTAGEM, alvo), pasta = join(lugar, "mapa-de-estudos"), zip = `mapa-de-estudos-${alvo}.zip`;
  cpSync(base, pasta, { recursive: true });
  const janela = alvo.startsWith("windows"), mac = alvo.startsWith("macos");
  const binario = join(pasta, janela ? "node.exe" : "node"), inicio = janela ? "iniciar.bat" : mac ? "iniciar.command" : "iniciar.sh";
  cpSync(await node(alvo), binario);
  writeFileSync(join(pasta, inicio), janela ? BAT : SH);
  writeFileSync(join(pasta, "LEIA-ME.txt"), leia(inicio).replace(/\n/g, janela ? "\r\n" : "\n"));
  if (!janela) for (const f of [binario, join(pasta, inicio)]) chmodSync(f, 0o755);
  await promisify(execFile)("zip", ["-qry", zip, "mapa-de-estudos"], { cwd: lugar });
  renameSync(join(lugar, zip), join("pacotes", zip));
  const bytes = readFileSync(join("pacotes", zip));
  console.log(`pacotes/${zip}  ${(bytes.length / 1e6).toFixed(0)} MB`);
  return `${resumo(bytes)}  ${zip}`;
}));
writeFileSync("pacotes/SHA256SUMS", `${somas.join("\n")}\n`);
rmSync(MONTAGEM, { recursive: true });
