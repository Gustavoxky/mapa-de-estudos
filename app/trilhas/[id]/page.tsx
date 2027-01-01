import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AndamentoTrilha } from "@/modulos/navegacao/AndamentoTrilha";
import { ListaAulas } from "@/modulos/navegacao/ListaAulas";
import { cenarios } from "@/modulos/cenarios/cenarios";
import { trilhas } from "@/modulos/aulas/conteudo";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => trilhas.map(({ id }) => ({ id }));

async function achar({ params }: Props) {
  const { id } = await params;
  return trilhas.find((t) => t.id === id) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { nome, aulas } = await achar(props);
  return { title: nome, description: `${aulas.length} aulas de ${nome}, em português.` };
}

export default async function Pagina(props: Props) {
  const trilha = await achar(props);
  const aulas = trilha.aulas.map((a, i) => ({ id: a.id, nome: a.nome, minutos: a.minutos, cartoes: a.cartoes.length, revisao: i < trilha.revisao, cenario: cenarios.some((c) => c.aula === a.id) }));
  return (
    <div className="trilha" data-cor={trilha.cor}>
      <p className="trilho"><Link href="/">Início</Link> <span>{trilha.grupo}</span></p>
      <h1>{trilha.nome}</h1>
      <AndamentoTrilha aulas={aulas} />
      <div className="lado-a-lado">
        <section><h2>Aulas</h2><ListaAulas aulas={aulas} /></section>
        {trilha.projeto && <aside className="projeto"><b>Projeto da trilha</b><p>{trilha.projeto}</p></aside>}
      </div>
    </div>
  );
}
