"use client";
import Link from "next/link";
import { aulaFeita } from "@/lib/progresso";
import { useProgresso } from "@/lib/usar-progresso";

export type ItemAula = { id: string; nome: string; cartoes: number; revisao?: boolean };

/** As aulas como estações de uma linha: a marca fica cheia quando a aula é concluída. */
export function ListaAulas({ aulas }: { aulas: ItemAula[] }) {
  const progresso = useProgresso();
  return (
    <ol className="estacoes">
      {aulas.map((a) => {
        const feita = progresso !== null && aulaFeita(progresso, a.id);
        return (
          <li key={a.id} className={feita ? "feita" : undefined}>
            <Link href={`/aulas/${a.id}`} prefetch={false}>
              {a.nome}
              {a.revisao && <small> revisão opcional</small>}
              {feita && <span className="oculto"> (concluída)</span>}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
