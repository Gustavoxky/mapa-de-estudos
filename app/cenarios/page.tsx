import type { Metadata } from "next";
import Link from "next/link";
import { CenariosInicio } from "@/modulos/cenarios/CenariosInicio";
import { ListaCenarios } from "@/modulos/cenarios/ListaCenarios";
import { ConvitePlantao } from "@/modulos/cenarios/Plantao";
import { CenariosVencidos } from "@/modulos/progresso/CenariosVencidos";
import { cenarios, grupos, resumir } from "@/modulos/cenarios/cenarios";
import { incidentes } from "@/modulos/cenarios/incidentes";

export const metadata: Metadata = { title: "Cenários", description: "Falhas reais para praticar em contêineres, na sua máquina." };

export default function Pagina() {
  return (
    <div className="larga">
      <h1>Cenários</h1>
      <p className="sub">Sistemas de verdade, em contêineres na sua máquina, para você quebrar e consertar. <Link href="/cenarios/historico">Ver o seu histórico</Link></p>
      <CenariosInicio />
      <ConvitePlantao ids={incidentes.map((i) => i.id)} />
      <CenariosVencidos cenarios={cenarios.map(resumir)} />
      {grupos.map((g) => <ListaCenarios key={g.nome} titulo={g.nome} contar cor={g.cor} cenarios={g.cenarios.map(resumir)} />)}
    </div>
  );
}
