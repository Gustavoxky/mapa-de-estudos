import { readFileSync } from "node:fs";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Exercicio } from "@/modulos/exercicios/Exercicio";
import { exercicios } from "@/modulos/exercicios/exercicios";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => exercicios.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: exercicios.find((e) => e.id === id)?.nome };
}

export default async function Pagina({ params }: Props) {
  const { id } = await params;
  const i = exercicios.findIndex((e) => e.id === id), exercicio = exercicios[i], proximo = exercicios[i + 1];
  if (!exercicio) notFound();
  return (
    <article className="exercicio" data-cor={exercicio.cor}>
      <p className="trilho"><Link href="/exercicios">Exercícios</Link> <span>{`${exercicio.tema}, ${exercicio.nivel}`}</span></p>
      <h1>{exercicio.nome}</h1>
      {/* HTML gerado no build a partir de conteudo/exercicios.md */}
      <div className="texto" dangerouslySetInnerHTML={{ __html: exercicio.enunciado }} />
      <Exercicio key={id} exercicio={exercicio} proximo={proximo && { id: proximo.id, nome: proximo.nome }}
        base={exercicio.linguagem === "sql" ? readFileSync("public/sandbox/base.sql", "utf8") : undefined} />
      <p className="trilho">Para rever a teoria: <Link href={`/aulas/${exercicio.aula.id}`}>{exercicio.aula.nome}</Link></p>
    </article>
  );
}
