"use client";
import { useCallback, useEffect, useState } from "react";
import type { Diagnostico } from "@/modulos/cenarios/servidor/diagnostico";
import { RAIZ } from "@/modulos/comum/raiz";

/** Todo pedido à API local leva o cabeçalho que outro site não consegue enviar. */
export async function pedir(caminho: string, corpo?: unknown, sinal?: AbortSignal): Promise<Response> {
  const r = await fetch(`/api/local/${caminho}`, {
    method: corpo === undefined ? "GET" : "POST", headers: { "x-mapa-local": "1" }, cache: "no-store",
    ...(corpo !== undefined && { body: JSON.stringify(corpo) }), ...(sinal && { signal: sinal }),
  });
  if (!r.ok) throw new Error((await r.json().catch(() => null))?.erro ?? `O app respondeu ${r.status}.`);
  return r;
}

/** Lê um fluxo de texto que termina com o código de saída. Devolve se deu certo. */
export async function acompanhar(r: Response, escrever: (texto: string) => void): Promise<boolean> {
  const leitor = r.body!.pipeThrough(new TextDecoderStream()).getReader();
  let fim: string | null = null;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) return fim === "0";
    if (fim !== null) { fim += value; continue; }
    const i = value.indexOf("\u001e");
    if (i >= 0) fim = value.slice(i + 1);
    if (i !== 0) escrever(i > 0 ? value.slice(0, i) : value);
  }
}

export type Local = { situacao: "verificando" | "site" | "local"; diagnostico: Diagnostico | null; conferir: () => void };

/** Descobre se a página está no site público ou no app iniciado nesta máquina. */
export function useLocal(): Local {
  const [situacao, setSituacao] = useState<Local["situacao"]>(RAIZ ? "site" : "verificando");
  const [diagnostico, setDiagnostico] = useState<Diagnostico | null>(null);
  const conferir = useCallback(() => {
    if (RAIZ) return;
    setDiagnostico(null);
    pedir("diagnostico").then((r) => r.json()).then((d: Diagnostico) => { setDiagnostico(d); setSituacao("local"); }, () => setSituacao("site"));
  }, []);
  useEffect(conferir, [conferir]);
  return { situacao, diagnostico, conferir };
}
