"use client";
import Link from "next/link";
import type { Nivel } from "@/lib/exercicios";
import { exercicioFeito } from "@/lib/progresso";
import { useProgresso } from "@/lib/usar-progresso";

export type ItemExercicio = { id: string; nome: string; nivel: Nivel; tema: string };

export function ListaExercicios({ exercicios, porTema = true }: { exercicios: ItemExercicio[]; porTema?: boolean }) {
  const progresso = useProgresso();
  const feito = (id: string) => !!progresso && exercicioFeito(progresso, id);
  const temas = porTema ? [...new Set(exercicios.map((e) => e.tema))] : [""];
  return temas.map((tema) => {
    const itens = exercicios.filter((e) => !tema || e.tema === tema);
    return (
      <section key={tema} className="exercicios">
        {tema && <h2>{tema} <small>{`${itens.filter((e) => feito(e.id)).length} de ${itens.length}`}</small></h2>}
        <ol className="estacoes">
          {itens.map((e) => (
            <li key={e.id} className={feito(e.id) ? "feita" : undefined}>
              <Link href={`/exercicios/${e.id}`} prefetch={false}>
                {e.nome} <small>{e.nivel}</small>
                {feito(e.id) && <span className="oculto"> (resolvido)</span>}
              </Link>
            </li>
          ))}
        </ol>
      </section>
    );
  });
}
