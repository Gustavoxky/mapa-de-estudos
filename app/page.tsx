import { Versao } from "@/modulos/cenarios/Versao";
import { ConviteBaixar } from "@/modulos/cenarios/Baixar";
import { Sugerido } from "@/modulos/cenarios/Historico";
import { assuntos, cenarios } from "@/modulos/cenarios/cenarios";
import { incidentes } from "@/modulos/cenarios/incidentes";
import { exercicios } from "@/modulos/exercicios/exercicios";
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
        <h1>Início</h1>
        <p className="sub">{`${mapa.length} trilhas e ${total} aulas em português, com exercícios corrigidos na hora e sistemas reais para consertar.`}</p>
      </div>
      <Retomar trilhas={mapa} totais={{ exercicios: exercicios.length, cenarios: cenarios.length, plantao: incidentes.length }} />
      <Sugerido assuntos={assuntos} comLink />
      <ConviteBaixar />
      <Versao>
        <h2 id="trilhas">Trilhas</h2>
        <Mapa trilhas={mapa} />
      </Versao>
    </>
  );
}
