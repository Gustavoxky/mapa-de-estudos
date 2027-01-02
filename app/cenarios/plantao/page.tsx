import type { Metadata } from "next";
import Link from "next/link";
import { Plantao, type Chamado } from "@/modulos/cenarios/Plantao";
import { cenarios } from "@/modulos/cenarios/cenarios";
import { incidentes } from "@/modulos/cenarios/incidentes";
import { referencias } from "@/modulos/cenarios/relatorios";
import { trilhas } from "@/modulos/aulas/conteudo";

export const metadata: Metadata = { title: "Plantão", description: "Um incidente sorteado, só com o alerta, em máquinas de verdade." };

const aulas = trilhas.flatMap((t) => t.aulas);
const chamados: Chamado[] = incidentes.map((i) => {
  const { nome, servicos, acoes, aula } = cenarios.find((c) => c.id === i.cenario)!, a = aulas.find((x) => x.id === (i.aula ?? aula));
  const { aula: _, ...resto } = i;
  return { ...resto, nome: i.nome ?? nome, roteiro: nome, pontos: referencias[i.id]!, servicos, botoes: acoes.filter((x) => i.acoes.includes(x.id)), ...(a && { aula: { id: a.id, nome: a.nome } }) };
});
const teoria = aulas.find((a) => a.nome === "Aprender com incidentes");

export default function Pagina() {
  return (
    <div data-cor="rosa">
      <p className="trilho"><Link href="/cenarios">Cenários</Link></p>
      <h1>Plantão</h1>
      <p className="sub">Um incidente sorteado, só com o alerta. O problema precisa passar e não voltar.</p>
      <Plantao chamados={chamados} teoria={teoria && { id: teoria.id, nome: teoria.nome }} />
    </div>
  );
}
