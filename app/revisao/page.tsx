import { Revisao } from "@/componentes/Revisao";
import { cartoes } from "@/lib/conteudo";

export const metadata = { title: "Revisão" };

export default function Pagina() {
  return <div className="aula"><Revisao cartoes={cartoes} /></div>;
}
