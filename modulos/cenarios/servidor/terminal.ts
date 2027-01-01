import { spawn, type ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";

type Sessao = { processo: ChildProcess; cenario: string; servico: string };
const global_ = globalThis as unknown as { mapaSessoes?: Map<string, Sessao> };
const sessoes = (global_.mapaSessoes ??= new Map<string, Sessao>());
const LIMITE = 12;

export const medida = (v: unknown, padrao: number) => (Number.isInteger(v) && (v as number) >= 2 && (v as number) <= 500 ? (v as number) : padrao);

/** Abre um bash no contêiner. O `script` cria lá dentro o terminal de verdade, então nada precisa ser compilado nesta máquina. */
export function abrir(cenario: string, servico: string, colunas: number, linhas: number): Response {
  if (sessoes.size >= LIMITE) return Response.json({ erro: "Há terminais demais abertos. Feche algum." }, { status: 429 });
  const id = randomBytes(16).toString("hex");
  const inicio = `tty > /tmp/tty-${id}; stty cols ${colunas} rows ${linhas}; exec bash --rcfile /cenario/bashrc`;
  const [comando, ...args] = ["docker", ...dentro(cenario, servico, "env", "TERM=xterm-256color", "LANG=C.UTF-8", "SHELL=/bin/bash", "script", "-qfc", inicio, "/dev/null")];
  const processo = spawn(comando!, args, { stdio: ["pipe", "pipe", "pipe"], windowsHide: true });
  sessoes.set(id, { processo, cenario, servico });
  processo.stdin!.on("error", () => {}); // a máquina caiu com a sessão aberta
  let aberto = true;
  const encerrar = () => {
    sessoes.delete(id);
    processo.stdin!.end(); // o fim da entrada encerra o bash lá dentro; matar só o cliente o deixaria vivo
    setTimeout(() => processo.kill(), 1500).unref();
  };
  const corpo = new ReadableStream<Uint8Array>({
    start(c) {
      const mandar = (b: Uint8Array) => { if (aberto) c.enqueue(b); };
      processo.stdout!.on("data", mandar);
      processo.stderr!.on("data", mandar);
      processo.on("error", () => {});
      processo.on("close", () => { sessoes.delete(id); if (aberto) { aberto = false; c.close(); } });
    },
    cancel() { aberto = false; encerrar(); },
  });
  return new Response(corpo, { headers: { "content-type": "application/octet-stream", "cache-control": "no-store, no-transform", "x-sessao": id } });
}

export async function usar(id: string, corpo: Record<string, unknown>): Promise<Response> {
  const s = sessoes.get(id);
  if (!s) return Response.json({ erro: "Esta sessão terminou." }, { status: 404 });
  if (typeof corpo.dados === "string") s.processo.stdin!.write(corpo.dados);
  else await rodar(dentro(s.cenario, s.servico, "bash", "-c", `stty -F "$(cat /tmp/tty-${id})" cols ${medida(corpo.colunas, 80)} rows ${medida(corpo.linhas, 24)}`));
  return new Response(null, { status: 204 });
}
