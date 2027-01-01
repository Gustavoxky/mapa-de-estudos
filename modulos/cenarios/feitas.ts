import { useEffect } from "react";
import { anotar, guardarCenario, guardarSemAjuda, revisarCenario, type Tentativa } from "@/modulos/progresso/progresso";
import { mudarProgresso } from "@/modulos/progresso/usar-progresso";

/** A subida atual das máquinas: quando começou, as etapas que passaram e, no modo sem ajuda, o que foi pedido e quando começou.
 *  Quem apaga e sobe de novo recomeça; o progresso, não. */
export type Feitas = { vez: string; etapas: number[]; inicio?: number; semAjuda?: { inicio: number; fim?: number; ajudas: string[] } };
const chaveDe = (id: string) => `mapa-estudos-cenario-${id}`;
const PREFERENCIA = "mapa-estudos-sem-ajuda";

export function lerFeitas(id: string): Feitas {
  try {
    const g = JSON.parse(localStorage.getItem(chaveDe(id)) ?? "{}"), s = g.semAjuda;
    if (typeof g.vez === "string" && Array.isArray(g.etapas)) return { vez: g.vez, etapas: g.etapas, ...(typeof g.inicio === "number" && { inicio: g.inicio }), ...(typeof s?.inicio === "number" && Array.isArray(s.ajudas) && { semAjuda: s }) };
  } catch { /* guardado estragado: começa do zero */ }
  return { vez: "", etapas: [] };
}

const guardar = (chave: string, valor: string) => { try { localStorage.setItem(chave, valor); } catch { /* só não lembra */ } };
export const guardarFeitas = (id: string, feitas: Feitas) => guardar(chaveDe(id), JSON.stringify(feitas));

export const lerPreferencia = () => { try { return localStorage.getItem(PREFERENCIA) === "sim"; } catch { return false; } };
export const guardarPreferencia = (semAjuda: boolean) => guardar(PREFERENCIA, semAjuda ? "sim" : "nao");

/** Uma etapa passou: devolve a subida atualizada e leva o avanço para o progresso. */
export function passarEtapa(id: string, feitas: Feitas, etapa: number, total: number, agora: number): Feitas {
  const etapas = [...new Set([...feitas.etapas, etapa])], s = feitas.semAjuda, acabou = etapas.length >= total, agoraSim = acabou && feitas.etapas.length < total;
  const novas: Feitas = { ...feitas, etapas, ...(s && acabou && { semAjuda: { ...s, fim: s.fim ?? agora } }) };
  const inicio = s?.inicio ?? feitas.inicio;
  const tentativa: Tentativa = { id, tipo: "cenario", t: agora, ok: true, ...(inicio !== undefined && { seg: Math.round((agora - inicio) / 1000) }), ...(s && { ajudas: s.ajudas.length }) };
  mudarProgresso((p) => {
    const r = guardarCenario(p, id, etapas.length, total, agora), q = agoraSim ? anotar(revisarCenario(r, id, total, s?.ajudas.length, agora), tentativa) : r, fim = novas.semAjuda?.fim;
    return fim ? guardarSemAjuda(q, id, { ajudas: novas.semAjuda!.ajudas.length, seg: Math.round((fim - novas.semAjuda!.inicio) / 1000) }) : q;
  });
  return novas;
}

/** Leva para o progresso o que foi feito antes de ele conhecer os cenários. */
export function useFeitosAntes(cenarios: { id: string; etapas: number }[]) {
  useEffect(() => {
    const antes = cenarios.map((c) => ({ ...c, n: lerFeitas(c.id).etapas.length })).filter((c) => c.n > 0);
    if (antes.length) mudarProgresso((p) => antes.reduce((q, c) => guardarCenario(q, c.id, c.n, c.etapas, Date.now()), p));
  }, [cenarios]);
}

export function duracao(seg: number) {
  const min = Math.floor(seg / 60);
  return min < 1 ? "menos de 1 min" : min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}`;
}
export const comAjudas = (n: number) => (n === 0 ? "sem ajuda" : `com ${n} ${n === 1 ? "ajuda" : "ajudas"}`);
