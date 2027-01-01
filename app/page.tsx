import { ConviteBaixar } from "@/componentes/cenarios/Baixar";
import { Mapa } from "@/componentes/mapa/Mapa";
import { Retomar } from "@/componentes/progresso/Retomar";
import { trilhas } from "@/lib/conteudo";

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
        <Retomar trilhas={mapa} />
      </div>
      <ConviteBaixar />
      <Mapa trilhas={mapa} />
    </>
  );
}
