import type { Metadata } from "next";
import { ListaPrs } from "@/modulos/prs/ListaPrs";
import { prs, resumir } from "@/modulos/prs/prs";

export const metadata: Metadata = { title: "Revisar PRs", description: "Pull requests para revisar: comente nas linhas, decida e compare com uma revisão de referência." };

export default function Pagina() {
  return (
    <div className="coluna">
      <h1>Revisar PRs</h1>
      <p className="sub">Leia a mudança, comente nas linhas e decida se ela entra. Depois compare com uma revisão de referência. Nem todo PR tem um erro que impede.</p>
      <ListaPrs prs={prs.map(resumir)} />
    </div>
  );
}
