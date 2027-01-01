import { ConviteBaixar } from "@/modulos/cenarios/Baixar";
import { cenarios } from "@/modulos/cenarios/cenarios";
import { Mapa } from "@/modulos/navegacao/Mapa";
import { Retomar } from "@/modulos/navegacao/Retomar";
import { trilhas } from "@/modulos/aulas/conteudo";

export default function Pagina() {
  const mapa = trilhas.map(({ id, nome, grupo, cor, projeto, revisao, aulas }) => ({
    id, nome, grupo, cor, projeto,
    aulas: aulas.map((a, i) => ({ id: a.id, nome: a.nome, minutos: a.minutos, cartoes: a.cartoes.length, revisao: i < revisao })),
  }));
  const total = mapa.reduce((n, t) => n + t.aulas.length, 0);
  return (
    <>
      <div className="abertura">
        <div>
          <h1>Mapa de estudos</h1>
          <p className="sub">{`${mapa.length} trilhas e ${total} aulas em português, com exercícios comentados.`}</p>
        </div>
        <Retomar trilhas={mapa} cenarios={cenarios.length} />
      </div>
      <ConviteBaixar />
      <Mapa trilhas={mapa} />
    </>
  );
}
