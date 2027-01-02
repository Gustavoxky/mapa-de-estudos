"use client";
import { useCallback, useEffect, useState } from "react";
import type { Estado } from "@/modulos/cenarios/servidor/estado";
import { acompanhar, pedir } from "@/modulos/cenarios/usar-local";

export type Maquinas = ReturnType<typeof useMaquinas>;

/** As máquinas de um cenário: o estado delas, a cada 3 segundos, e o que se pode fazer. Sem `id`, não há cenário escolhido. */
export function useMaquinas(id: string | null, local: boolean) {
  const [estado, setEstado] = useState<Estado | null>(null);
  const [fazendo, setFazendo] = useState<string | null>(null);
  const [saida, setSaida] = useState("");
  const [erro, setErro] = useState("");

  const atualizar = useCallback(async (alvo = id) => {
    if (alvo) await pedir(`cenarios/${alvo}`).then((r) => r.json()).then(setEstado, () => setEstado(null));
  }, [id]);
  useEffect(() => {
    if (!local || !id) return;
    void atualizar();
    const t = setInterval(() => { if (!document.hidden) void atualizar(); }, 3000);
    return () => { clearInterval(t); setEstado(null); };
  }, [local, id, atualizar]);

  /** Devolve se deu certo; o motivo de não ter dado fica em `erro`. */
  const executar = async (nome: string, acao: () => Promise<void>, alvo = id) => {
    let certo = true;
    setErro("");
    setFazendo(nome);
    try { await acao(); } catch (e) { certo = false; setErro((e as Error).message); }
    await atualizar(alvo);
    setFazendo(null);
    return certo;
  };
  const transmitir = (nome: "subir" | "apagar", alvo = id, variante?: string) => executar(nome, async () => {
    setSaida("");
    const certo = await acompanhar(await pedir(`cenarios/${alvo}/${nome}`, { variante }), (t) => setSaida((s) => (s + t).slice(-20_000)));
    if (!certo) throw new Error(nome === "subir" ? "O cenário não subiu. Veja a saída do Docker abaixo." : "O Docker não conseguiu apagar tudo. Veja a saída abaixo.");
    setSaida("");
  }, alvo);
  const agir = (acao: string) => executar(acao, async () => { await pedir(`cenarios/${id}/acao`, { acao }); });

  return { estado, fazendo, saida, erro, executar, transmitir, agir, noAr: local && !!estado?.existe, montando: fazendo === "subir" || fazendo === "apagar" || !!estado?.ocupado };
}
