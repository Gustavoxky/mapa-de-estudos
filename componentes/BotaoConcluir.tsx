"use client";
import { alternarAula, aulaFeita } from "@/lib/progresso";
import { mudarProgresso, useProgresso } from "@/lib/usar-progresso";

export function BotaoConcluir({ aula }: { aula: string }) {
  const progresso = useProgresso();
  const feita = progresso !== null && aulaFeita(progresso, aula);
  return (
    <button className={feita ? "botao leve" : "botao"} onClick={() => mudarProgresso((p) => alternarAula(p, aula, Date.now()))}>
      {feita ? "Desmarcar conclusão" : "Concluir e revisar os cartões depois"}
    </button>
  );
}
