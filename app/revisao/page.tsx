import { Revisao } from "@/modulos/progresso/Revisao";
import { CenariosVencidos } from "@/modulos/progresso/CenariosVencidos";
import { cenarios, resumir } from "@/modulos/cenarios/cenarios";
import { cartoesDePensar } from "@/modulos/cenarios/respostas";
import { cartoes } from "@/modulos/aulas/conteudo";

export const metadata = { title: "Revisão" };

export default function Pagina() {
  return <div className="coluna"><Revisao cartoes={[...cartoes, ...cartoesDePensar]} /><CenariosVencidos cenarios={cenarios.map(resumir)} /></div>;
}
