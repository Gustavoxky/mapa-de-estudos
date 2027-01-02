import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cenario } from "@/modulos/cenarios/Cenario";
import { cenarios } from "@/modulos/cenarios/cenarios";
import { respostas } from "@/modulos/cenarios/respostas";
import { trilhas } from "@/modulos/aulas/conteudo";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => cenarios.map(({ id }) => ({ id }));

async function achar({ params }: Props) {
  const { id } = await params;
  return cenarios.find((c) => c.id === id) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { nome, resumo } = await achar(props);
  return { title: nome, description: resumo };
}

export default async function Pagina(props: Props) {
  const cenario = await achar(props);
  const aula = trilhas.flatMap((t) => t.aulas).find((a) => a.id === cenario.aula);
  return (
    <>
      <p className="trilho"><Link href="/cenarios">Cenários</Link> <span>{`cerca de ${cenario.minutos} min`}</span></p>
      <h1>{cenario.nome}</h1>
      <p className="sub">{cenario.resumo}{aula && <> Teoria: <Link href={`/aulas/${aula.id}`}>{aula.nome}</Link>.</>}</p>
      <Cenario cenario={cenario} respostas={respostas[cenario.id]!} />
    </>
  );
}
