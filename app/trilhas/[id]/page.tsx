import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListaAulas } from "@/componentes/ListaAulas";
import { trilhas } from "@/lib/conteudo";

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
  return (
    <div className="coluna trilha" data-cor={trilha.cor}>
      <p><Link href="/">Voltar ao mapa</Link></p>
      <h1>{trilha.nome}</h1>
      {trilha.projeto && <div className="projeto"><b>Projeto da trilha</b><p>{trilha.projeto}</p></div>}
      <h2>Aulas</h2>
      <ListaAulas aulas={trilha.aulas.map((a, i) => ({ id: a.id, nome: a.nome, cartoes: a.cartoes.length, revisao: i < trilha.revisao }))} />
    </div>
  );
}
