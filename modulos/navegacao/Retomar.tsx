"use client";
import Link from "next/link";
import type { TrilhaDoMapa } from "@/modulos/navegacao/Mapa";
import { aulaFeita, paraRevisar, proximaAula, vazio } from "@/modulos/progresso/progresso";
import { useProgresso } from "@/modulos/progresso/usar-progresso";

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
          <small>{feitas ? "Continue em" : "Comece por aqui:"} {proxima.trilha.nome}{proxima.aula.minutos && ` · ${proxima.aula.minutos} min`}</small>
          <strong>{proxima.aula.nome}</strong>
        </Link>
      )}
      {vencidos > 0 && (
        <Link className="vencidos" href="/revisao"><strong>{vencidos}</strong> {vencidos === 1 ? "cartão" : "cartões"} para revisar</Link>
      )}
      <div className="total">
        <p>{`${feitas} de ${aulas.length} aulas concluídas`}</p>
        <span className="barra" aria-hidden="true"><i style={{ width: `${(feitas / aulas.length) * 100}%` }} /></span>
      </div>
    </div>
  );
}
