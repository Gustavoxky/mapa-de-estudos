import { spawn } from "node:child_process";
import { join } from "node:path";
import { cenarios } from "@/modulos/cenarios/cenarios";

export type Saida = { codigo: number | null; texto: string; erro: string };

/** Sempre uma lista de argumentos, nunca uma linha de shell. */
export function rodar(args: string[], limite = 15_000): Promise<Saida> {
  return new Promise((pronto) => {
    const p = spawn("docker", args, { stdio: ["ignore", "pipe", "pipe"], windowsHide: true, timeout: limite });
    let texto = "", erro = "";
    p.stdout.setEncoding("utf8").on("data", (d) => { texto += d; });
    p.stderr.setEncoding("utf8").on("data", (d) => { erro += d; });
    p.on("error", (e) => pronto({ codigo: null, texto, erro: e.message }));
    p.on("close", (codigo) => pronto({ codigo, texto, erro }));
  });
}

export const projeto = (cenario: string) => `mapa-${cenario}`;
export const compose = (cenario: string, ...args: string[]) =>
  ["compose", "-p", projeto(cenario), "-f", join(/* turbopackIgnore: true */ process.cwd(), "modulos/cenarios/ambientes", cenario, "compose.yaml"), "--progress", "plain", "--ansi", "never", ...args];
export const dentro = (cenario: string, servico: string, ...comando: string[]) =>
  compose(cenario, "exec", "-T", "-u", cenarios.find((c) => c.id === cenario)?.usuario ?? "nobody", servico, ...comando);

/** Separa o texto do código de saída, que vai na última linha. */
export const FIM = "\u001e";
const SEM_BUFFER = { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store, no-transform", "x-accel-buffering": "no" };

/** A saída do comando em fluxo. Se a página fechar, `soltar` decide se ele para (logs) ou termina sozinho (subir). */
export function transmitir(args: string[], aoSair: "parar" | "continuar", depois?: () => void, variante = ""): Response {
  const p = spawn("docker", args, { stdio: ["ignore", "pipe", "pipe"], windowsHide: true, env: { ...process.env, MAPA_VARIANTE: variante } });
  const letras = new TextEncoder();
  let aberto = true;
  const corpo = new ReadableStream<Uint8Array>({
    start(c) {
      const mandar = (b: Uint8Array) => { if (aberto) c.enqueue(b); };
      const fechar = (codigo: number | string | null) => {
        depois?.();
        mandar(letras.encode(`${FIM}${codigo ?? 1}`));
        if (aberto) { aberto = false; c.close(); }
      };
      p.stdout.on("data", mandar);
      p.stderr.on("data", mandar);
      p.on("error", (e) => { mandar(letras.encode(`${e.message}\n`)); });
      p.on("close", fechar);
    },
    cancel() { aberto = false; if (aoSair === "parar") p.kill(); },
  });
  return new Response(corpo, { headers: SEM_BUFFER });
}
