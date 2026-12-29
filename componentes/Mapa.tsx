"use client";
import { Fragment, useState, type CSSProperties } from "react";
import { ListaAulas, type ItemAula } from "@/componentes/ListaAulas";
import type { Cor } from "@/lib/conteudo";
import { aulaFeita, proximaAula, vazio } from "@/lib/progresso";
import { useProgresso } from "@/lib/usar-progresso";

export type TrilhaDoMapa = { id: string; nome: string; grupo: string; cor: Cor; projeto: string; aulas: ItemAula[] };

export function Mapa({ trilhas }: { trilhas: TrilhaDoMapa[] }) {
  const progresso = useProgresso() ?? vazio;
  const [escolhida, escolher] = useState<string | null>(null);
  const aberta = escolhida ?? (proximaAula(trilhas, progresso)?.trilha ?? trilhas[0]!).id;
  const itens = trilhas.length + new Set(trilhas.map((t) => t.grupo)).size;
  return (
    <div className="mapa" style={{ "--itens": itens } as CSSProperties}>
      {trilhas.map((t, i) => {
        const feitas = t.aulas.filter((a) => aulaFeita(progresso, a.id)).length;
        const estaAberta = t.id === aberta;
        return (
          <Fragment key={t.id}>
            {t.grupo !== trilhas[i - 1]?.grupo && <h2 className="grupo" data-cor={t.cor}>{t.grupo}</h2>}
            <button className={estaAberta ? "tema on" : "tema"} data-cor={t.cor} aria-expanded={estaAberta} onClick={() => escolher(t.id)}>
              <span>{t.nome}</span>
              <small>{`${feitas} de ${t.aulas.length} aulas`}</small>
              <span className="barra" aria-hidden="true"><i style={{ width: `${(feitas / t.aulas.length) * 100}%` }} /></span>
            </button>
            {estaAberta && (
              <section className="painel" data-cor={t.cor} aria-label={t.nome}>
                <h3>{t.nome}</h3>
                <ListaAulas aulas={t.aulas} />
                {t.projeto && <div className="projeto"><b>Projeto da trilha</b><p>{t.projeto}</p></div>}
              </section>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
