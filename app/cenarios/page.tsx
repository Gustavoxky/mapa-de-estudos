import type { Metadata } from "next";
import Link from "next/link";
import { CenariosInicio } from "@/modulos/cenarios/CenariosInicio";
import { cenarios } from "@/modulos/cenarios/cenarios";

export const metadata: Metadata = { title: "Cenários", description: "Falhas reais para praticar em contêineres, na sua máquina." };

export default function Pagina() {
  return (
    <div className="coluna">
      <h1>Cenários</h1>
      <p className="sub">Sistemas de verdade, em contêineres na sua máquina, para você quebrar e consertar.</p>
      <div className="lista">
        {cenarios.map((c) => (
          <Link key={c.id} className="item" href={`/cenarios/${c.id}`}><b>{c.nome}</b> <small>{`${c.etapas.length} etapas · cerca de ${c.minutos} min`}</small><p>{c.resumo}</p></Link>
        ))}
      </div>
      <CenariosInicio />
    </div>
  );
}
