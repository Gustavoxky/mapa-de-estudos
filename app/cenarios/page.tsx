import type { Metadata } from "next";
import { CenariosInicio } from "@/modulos/cenarios/CenariosInicio";
import { ListaCenarios } from "@/modulos/cenarios/ListaCenarios";
import { grupos, resumir } from "@/modulos/cenarios/cenarios";

export const metadata: Metadata = { title: "Cenários", description: "Falhas reais para praticar em contêineres, na sua máquina." };

export default function Pagina() {
  return (
    <div className="coluna">
      <h1>Cenários</h1>
      <p className="sub">Sistemas de verdade, em contêineres na sua máquina, para você quebrar e consertar.</p>
      <CenariosInicio />
      {grupos.map((g) => <ListaCenarios key={g.nome} titulo={g.nome} contar cenarios={g.cenarios.map(resumir)} />)}
    </div>
  );
}
