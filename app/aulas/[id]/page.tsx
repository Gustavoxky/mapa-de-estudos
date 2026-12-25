import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotaoConcluir } from "@/componentes/BotaoConcluir";
import { trilhas } from "@/lib/conteudo";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => trilhas.flatMap((t) => t.aulas.map(({ id }) => ({ id })));

async function achar({ params }: Props) {
  const { id } = await params;
  const trilha = trilhas.find((t) => t.aulas.some((a) => a.id === id));
  if (!trilha) notFound();
  const i = trilha.aulas.findIndex((a) => a.id === id);
  return { trilha, aula: trilha.aulas[i]!, anterior: trilha.aulas[i - 1], proxima: trilha.aulas[i + 1] };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { aula, trilha } = await achar(props);
  return { title: aula.nome, description: `Aula da trilha ${trilha.nome}, com exercício comentado.` };
}

export default async function Pagina(props: Props) {
  const { aula, trilha, anterior, proxima } = await achar(props);
  return (
    <article className="aula">
      <Link className="volta" href={`/trilhas/${trilha.id}`}>{trilha.nome}</Link>
      <h1>{aula.nome}</h1>
      {/* HTML gerado no build a partir de conteudo/, nunca de texto enviado por visitantes */}
      <div dangerouslySetInnerHTML={{ __html: aula.html }} />
      <div className="linha">
        <BotaoConcluir aula={aula.id} />
        {anterior && <Link className="b s" href={`/aulas/${anterior.id}`}>Anterior</Link>}
        {proxima && <Link className="b s" href={`/aulas/${proxima.id}`}>Próxima: {proxima.nome}</Link>}
      </div>
    </article>
  );
}
