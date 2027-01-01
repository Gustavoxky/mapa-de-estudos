"use client";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ListaAulas, type ItemAula } from "@/modulos/navegacao/ListaAulas";
import type { Cor } from "@/modulos/aulas/conteudo";
import { aulaFeita, proximaAula, vazio } from "@/modulos/progresso/progresso";
import { useProgresso } from "@/modulos/progresso/usar-progresso";

export type TrilhaDoMapa = { id: string; nome: string; grupo: string; cor: Cor; projeto: string; aulas: ItemAula[] };

export function Mapa({ trilhas }: { trilhas: TrilhaDoMapa[] }) {
  const progresso = useProgresso();
  const [escolhida, escolher] = useState<string | null>(null);
  const aberta = escolhida ?? (proximaAula(trilhas, progresso ?? vazio)?.trilha ?? trilhas[0]!).id;
  const itens = trilhas.length + new Set(trilhas.map((t) => t.grupo)).size;
  const rola = useRef<HTMLDivElement>(null);
  const tocado = useRef<{ botao: HTMLElement; topo: number } | null>(null);

  // No celular, a lista que fecha acima empurraria o tema tocado para fora da tela.
  useLayoutEffect(() => {
    if (!tocado.current) return;
    const { botao, topo } = tocado.current, desvio = botao.getBoundingClientRect().top - topo;
    tocado.current = null;
    if (desvio) scrollBy({ top: desvio, behavior: "instant" });
  }, [aberta]);

  // No computador, a lista já abre na próxima aula.
  const pronto = progresso !== null;
  useEffect(() => {
    const caixa = rola.current, linha = caixa?.querySelector("[aria-current]")?.closest("li");
    if (caixa && linha && caixa.scrollHeight > caixa.clientHeight) caixa.scrollTop = linha.offsetTop - linha.offsetHeight * 2;
  }, [aberta, pronto]);

  return (
    <div className="mapa" style={{ "--itens": itens } as CSSProperties}>
      {trilhas.map((t, i) => {
        const feitas = t.aulas.filter((a) => aulaFeita(progresso ?? vazio, a.id)).length;
        const estaAberta = t.id === aberta;
        return (
          <Fragment key={t.id}>
            {t.grupo !== trilhas[i - 1]?.grupo && <h2 className="grupo" data-cor={t.cor}>{t.grupo}</h2>}
            <button className={estaAberta ? "tema on" : "tema"} data-cor={t.cor} aria-expanded={estaAberta} onClick={(e) => {
              if (!estaAberta) tocado.current = { botao: e.currentTarget, topo: e.currentTarget.getBoundingClientRect().top };
              escolher(t.id);
            }}>
              <span>{t.nome}</span>
              <small>{`${feitas} de ${t.aulas.length} aulas`}</small>
              <span className="barra" aria-hidden="true"><i style={{ width: `${(feitas / t.aulas.length) * 100}%` }} /></span>
            </button>
            {estaAberta && (
              <section className="painel" data-cor={t.cor} aria-label={t.nome}>
                <h3>{t.nome}</h3>
                <div className="rola" ref={rola}>
                  <ListaAulas aulas={t.aulas} />
                  {t.projeto && <div className="projeto"><b>Projeto da trilha</b><p>{t.projeto}</p></div>}
                </div>
              </section>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
