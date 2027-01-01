"use client";
import Link from "next/link";
import { aulaFeita, proximaAula } from "@/modulos/progresso/progresso";
import { useProgresso } from "@/modulos/progresso/usar-progresso";

export type ItemAula = { id: string; nome: string; cartoes: number; minutos?: number; revisao?: boolean; cenario?: boolean };

/** As aulas como estações de uma linha: a marca fica cheia quando a aula é concluída, e a próxima ganha destaque. */
export function ListaAulas({ aulas }: { aulas: ItemAula[] }) {
  const progresso = useProgresso();
  const proxima = progresso && proximaAula([{ aulas }], progresso)?.aula.id;
  return (
    <ol className="estacoes">
      {aulas.map((a) => {
        const feita = progresso !== null && aulaFeita(progresso, a.id);
        const marcas = [a.revisao && "revisão opcional", a.cenario && "com cenário"].filter(Boolean).join(" · ");
        return (
          <li key={a.id} className={feita ? "feita" : undefined}>
            <Link href={`/aulas/${a.id}`} prefetch={false} aria-current={a.id === proxima ? "step" : undefined}>
              <span>
                {a.nome}
                {marcas && <>{" "}<small>{marcas}</small></>}
                {feita && <span className="oculto"> (concluída)</span>}
              </span>
              {a.id === proxima && <span className="aqui" aria-hidden="true">a seguir</span>}
              {a.minutos && <small>{` ${a.minutos} min`}</small>}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
