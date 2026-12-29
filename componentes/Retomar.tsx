"use client";
import Link from "next/link";
import type { TrilhaDoMapa } from "@/componentes/Mapa";
import { aulaFeita, paraRevisar, proximaAula, vazio } from "@/lib/progresso";
import { useProgresso } from "@/lib/usar-progresso";

/** O que fazer agora: a próxima aula e os cartões vencidos. */
export function Retomar({ trilhas }: { trilhas: TrilhaDoMapa[] }) {
  const progresso = useProgresso() ?? vazio;
  const aulas = trilhas.flatMap((t) => t.aulas);
  const feitas = aulas.filter((a) => aulaFeita(progresso, a.id)).length;
  const proxima = proximaAula(trilhas, progresso);
  const cartoes = aulas.flatMap((aula) => Array.from({ length: aula.cartoes }, (_, i) => ({ id: `${aula.id}-${i + 1}`, aula })));
  const vencidos = paraRevisar(cartoes, progresso, Date.now()).length;
  return (
    <div className="retomar">
      {proxima && (
        <Link className="proxima" data-cor={proxima.trilha.cor} href={`/aulas/${proxima.aula.id}`}>
          <small>{feitas ? "Continue em" : "Comece por aqui:"} {proxima.trilha.nome}</small>
          <strong>{proxima.aula.nome}</strong>
        </Link>
      )}
      <p>{`${feitas} de ${aulas.length} aulas concluídas`}</p>
      {vencidos > 0 && <Link href="/revisao">{`${vencidos} ${vencidos === 1 ? "cartão" : "cartões"} para revisar`}</Link>}
    </div>
  );
}
