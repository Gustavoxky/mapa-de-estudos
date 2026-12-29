import { Mapa } from "@/componentes/Mapa";
import { Retomar } from "@/componentes/Retomar";
import { trilhas } from "@/lib/conteudo";

export default function Pagina() {
  const mapa = trilhas.map(({ id, nome, grupo, cor, projeto, aulas }) => ({
    id, nome, grupo, cor, projeto,
    aulas: aulas.map((a) => ({ id: a.id, nome: a.nome, cartoes: a.cartoes.length })),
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
      <Mapa trilhas={mapa} />
    </>
  );
}
