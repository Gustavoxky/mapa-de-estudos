import { useEffect } from "react";
import { guardarCenario } from "@/modulos/progresso/progresso";
import { mudarProgresso } from "@/modulos/progresso/usar-progresso";

/** As etapas que passaram na subida atual das máquinas. Quem apaga e sobe de novo recomeça; o progresso, não. */
export type Feitas = { vez: string; etapas: number[] };
const chaveDe = (id: string) => `mapa-estudos-cenario-${id}`;

export function lerFeitas(id: string): Feitas {
  try {
    const g = JSON.parse(localStorage.getItem(chaveDe(id)) ?? "{}");
    if (typeof g.vez === "string" && Array.isArray(g.etapas)) return g;
  } catch { /* guardado estragado: começa do zero */ }
  return { vez: "", etapas: [] };
}

export function guardarFeitas(id: string, feitas: Feitas, total: number) {
  try { localStorage.setItem(chaveDe(id), JSON.stringify(feitas)); } catch { /* só não lembra */ }
  mudarProgresso((p) => guardarCenario(p, id, feitas.etapas.length, total, Date.now()));
}

/** Leva para o progresso o que foi feito antes de ele conhecer os cenários. */
export function useFeitosAntes(cenarios: { id: string; etapas: number }[]) {
  useEffect(() => {
    const antes = cenarios.map((c) => ({ ...c, n: lerFeitas(c.id).etapas.length })).filter((c) => c.n > 0);
    if (antes.length) mudarProgresso((p) => antes.reduce((q, c) => guardarCenario(q, c.id, c.n, c.etapas, Date.now()), p));
  }, [cenarios]);
}
