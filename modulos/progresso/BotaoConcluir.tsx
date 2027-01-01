"use client";
import { alternarAula, aulaFeita } from "@/modulos/progresso/progresso";
import { mudarProgresso, useProgresso } from "@/modulos/progresso/usar-progresso";

export function BotaoConcluir({ aula, cartoes = 0 }: { aula: string; cartoes?: number }) {
  const progresso = useProgresso();
  const feita = progresso !== null && aulaFeita(progresso, aula);
  return (
    <div className={feita ? "concluir feita" : "concluir"}>
      <p role="status">{feita && `Aula concluída.${cartoes ? ` ${cartoes === 1 ? "O cartão dela está" : `Os ${cartoes} cartões dela estão`} na revisão.` : ""}`}</p>
      <button className={feita ? "botao leve" : "botao"} onClick={() => mudarProgresso((p) => alternarAula(p, aula, Date.now()))}>
        {feita ? "Desmarcar conclusão" : "Concluir e revisar os cartões depois"}
      </button>
    </div>
  );
}
