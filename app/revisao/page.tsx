import { Revisao } from "@/modulos/progresso/Revisao";
import { cartoes } from "@/modulos/aulas/conteudo";

export const metadata = { title: "Revisão" };

export default function Pagina() {
  return <div className="coluna"><Revisao cartoes={cartoes} /></div>;
}
