import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prs } from "@/modulos/prs/prs";
import { Revisar } from "@/modulos/prs/Revisar";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => prs.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: prs.find((p) => p.id === id)?.nome };
}

export default async function Pagina({ params }: Props) {
  const { id } = await params, pr = prs.find((p) => p.id === id);
  if (!pr) notFound();
  return (
    <article className="pr">
      <p className="trilho"><Link href="/prs">Revisar PRs</Link> <span>{`cerca de ${pr.minutos} min`}</span></p>
      <h1>{pr.nome}</h1>
      {/* HTML gerado no build a partir de conteudo/prs/ */}
      <div className="texto" dangerouslySetInnerHTML={{ __html: pr.descricao }} />
      <Revisar key={id} pr={pr} />
      <p className="trilho">Para rever a teoria: {pr.aulas.map((a) => <Link key={a.id} href={`/aulas/${a.id}`}>{a.nome}</Link>)}</p>
    </article>
  );
}
