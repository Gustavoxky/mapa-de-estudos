"use client";
import Link from "next/link";
import type { Cor } from "@/modulos/aulas/conteudo";
import type { Nivel } from "@/modulos/exercicios/exercicios";
import { exercicioFeito } from "@/modulos/progresso/progresso";
import { useProgresso } from "@/modulos/progresso/usar-progresso";

export type ItemExercicio = { id: string; nome: string; nivel: Nivel; tema: string; cor?: Cor };
type Props = { exercicios: ItemExercicio[]; porTema?: boolean; /** Esconde itens sem mudar a contagem do tema. */ mostrar?: (e: ItemExercicio) => boolean };

export function ListaExercicios({ exercicios, porTema = true, mostrar = () => true }: Props) {
  const progresso = useProgresso();
  const feito = (id: string) => !!progresso && exercicioFeito(progresso, id);
  const temas = porTema ? [...new Set(exercicios.map((e) => e.tema))] : [""];
  return temas.map((tema) => {
    const itens = exercicios.filter((e) => !tema || e.tema === tema), visiveis = itens.filter(mostrar);
    if (!visiveis.length) return null;
    return (
      <section key={tema} className="exercicios" data-cor={itens[0]!.cor}>
        {tema && <h2>{tema} <small>{`${itens.filter((e) => feito(e.id)).length} de ${itens.length}`}</small></h2>}
        <ol className="estacoes">
          {visiveis.map((e) => (
            <li key={e.id} className={feito(e.id) ? "feita" : undefined}>
              <Link href={`/exercicios/${e.id}`} prefetch={false}>
                <span>{e.nome}{feito(e.id) && <span className="oculto"> (resolvido)</span>}</span>{" "}
                <small className="nivel" data-nivel={e.nivel}>{e.nivel}</small>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    );
  });
}
