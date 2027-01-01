import type { Metadata } from "next";
import Link from "next/link";
import { Historico } from "@/modulos/cenarios/Historico";
import { assuntos } from "@/modulos/cenarios/cenarios";

export const metadata: Metadata = { title: "Histórico", description: "Cada cenário e plantão que você fez, com tempo e ajudas." };

export default function Pagina() {
  return (
    <>
      <p className="trilho"><Link href="/cenarios">Cenários</Link></p>
      <h1>Histórico</h1>
      <p className="sub">Cada cenário concluído e cada plantão, com o tempo e as ajudas. O tempo inclui as pausas: compare só com o seu, no mesmo cenário.</p>
      <Historico assuntos={assuntos} />
    </>
  );
}
