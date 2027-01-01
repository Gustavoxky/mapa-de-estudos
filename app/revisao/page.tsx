import { Revisao } from "@/componentes/progresso/Revisao";
import { cartoes } from "@/lib/conteudo";

export const metadata = { title: "Revisão" };

export default function Pagina() {
  return <div className="coluna"><Revisao cartoes={cartoes} /></div>;
}
