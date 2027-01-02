import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotaoConcluir } from "@/modulos/progresso/BotaoConcluir";
import { ExemplosVivos } from "@/modulos/sandbox/ExemplosVivos";
import { FalarIngles } from "@/modulos/aulas/FalarIngles";
import { Indice } from "@/modulos/aulas/Indice";
import { ListaExercicios } from "@/modulos/exercicios/ListaExercicios";
import { ListaCenarios } from "@/modulos/cenarios/ListaCenarios";
import { cenarios, resumir } from "@/modulos/cenarios/cenarios";
import { Ouvir } from "@/modulos/aulas/Ouvir";
import { audioDa } from "@/modulos/aulas/audio";
import { EM_INGLES, trilhas } from "@/modulos/aulas/conteudo";
import { ListaPrs } from "@/modulos/prs/ListaPrs";
import { prs, resumir as resumirPr } from "@/modulos/prs/prs";
import { exercicios } from "@/modulos/exercicios/exercicios";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => trilhas.flatMap((t) => t.aulas.map(({ id }) => ({ id })));

async function achar({ params }: Props) {
  const { id } = await params;
  const trilha = trilhas.find((t) => t.aulas.some((a) => a.id === id));
  if (!trilha) notFound();
  const i = trilha.aulas.findIndex((a) => a.id === id);
  return { trilha, posicao: i + 1, aula: trilha.aulas[i]!, anterior: trilha.aulas[i - 1], proxima: trilha.aulas[i + 1] };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { aula, trilha } = await achar(props);
  return { title: aula.nome, description: `Aula da trilha ${trilha.nome}, com exercício comentado.` };
}

export default async function Pagina(props: Props) {
  const { aula, trilha, posicao, anterior, proxima } = await achar(props);
  const audio = audioDa(aula.id);
  const praticar = exercicios.filter((e) => e.aula.id === aula.id).map(({ id, nome, nivel, tema }) => ({ id, nome, nivel, tema }));
  const revisar = prs.filter((p) => p.aulas.some((a) => a.id === aula.id)).map(resumirPr);
  const operar = cenarios.filter((c) => c.aula === aula.id).map(resumir);
  return (
    <article className="aula" data-cor={trilha.cor}>
      <header>
        <p><Link href={`/trilhas/${trilha.id}`}>{trilha.nome}</Link> <span>{`Aula ${posicao} de ${trilha.aulas.length}${posicao <= trilha.revisao ? " · revisão opcional" : ""}`}</span> <span>{`${aula.minutos} min de leitura`}</span></p>
        <h1>{aula.nome}</h1>
        {audio && (
          <Ouvir key={aula.id} aula={{ id: aula.id, nome: aula.nome, trilha: trilha.nome }} audio={audio} secoes={aula.secoes}
            proxima={proxima && audioDa(proxima.id) ? { id: proxima.id, nome: proxima.nome } : undefined} />
        )}
      </header>
      <Indice secoes={aula.secoes} />
      {/* HTML gerado no build a partir de conteudo/, nunca de texto enviado por visitantes */}
      <div className="texto" dangerouslySetInnerHTML={{ __html: aula.html }} />
      <ExemplosVivos />
      {EM_INGLES.has(trilha.id) && <FalarIngles />}
      {praticar.length > 0 && (
        <aside className="praticar">
          <h2>Exercícios com correção</h2>
          <ListaExercicios exercicios={praticar} porTema={false} />
        </aside>
      )}
      {revisar.length > 0 && <aside className="praticar"><h2>{revisar.length > 1 ? "PRs para revisar" : "PR para revisar"}</h2><ListaPrs prs={revisar} /></aside>}
      {operar.length > 0 && <aside className="praticar"><ListaCenarios titulo={operar.length > 1 ? "Cenários para praticar" : "Cenário para praticar"} cenarios={operar} /></aside>}
      <footer>
        <BotaoConcluir aula={aula.id} cartoes={aula.cartoes.length} />
        <nav aria-label="Outras aulas da trilha">
          {anterior && <Link href={`/aulas/${anterior.id}`}><small>Anterior</small>{anterior.nome}</Link>}
          {proxima && <Link className="seguinte" href={`/aulas/${proxima.id}`}><small>Próxima</small>{proxima.nome}</Link>}
        </nav>
      </footer>
    </article>
  );
}
