"use client";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { ListaAulas, type ItemAula } from "@/componentes/ListaAulas";
import { aulaFeita } from "@/lib/progresso";
import { useProgresso } from "@/lib/usar-progresso";

export type TrilhaDoMapa = { id: string; nome: string; grupo: string; temProjeto: boolean; aulas: ItemAula[] };

/** Liga a raiz aos temas e o tema aberto às aulas dele. No celular o CSS esconde o SVG. */
function tracar(mapa: HTMLElement): { d: string; ativa: boolean }[] {
  const origem = mapa.getBoundingClientRect();
  const ponto = (e: Element) => {
    const r = e.getBoundingClientRect();
    return { esq: r.left - origem.left, dir: r.right - origem.left, y: r.top - origem.top + r.height / 2 };
  };
  const curva = (de: Element, para: Element, ativa: boolean) => {
    const a = ponto(de), b = ponto(para), x = (a.dir + b.esq) / 2;
    return { d: `M${a.dir} ${a.y}C${x} ${a.y} ${x} ${b.y} ${b.esq} ${b.y}`, ativa };
  };
  const raiz = mapa.querySelector(".raiz")!;
  const aberto = mapa.querySelector(".tema.on")!;
  return [
    ...[...mapa.querySelectorAll(".tema:not(.on)")].map((t) => curva(raiz, t, false)),
    curva(raiz, aberto, true),
    ...[...mapa.querySelectorAll(".folha")].map((f) => curva(aberto, f, true)),
  ];
}

export function Mapa({ trilhas }: { trilhas: TrilhaDoMapa[] }) {
  const [aberta, abrir] = useState(trilhas[0]!.id);
  const [linhas, setLinhas] = useState<ReturnType<typeof tracar>>([]);
  const mapa = useRef<HTMLDivElement>(null);
  const progresso = useProgresso();

  useEffect(() => {
    const e = mapa.current!;
    const observador = new ResizeObserver(() => setLinhas(tracar(e)));
    observador.observe(e);
    return () => observador.disconnect();
  }, [aberta]);

  const itens = trilhas.length + new Set(trilhas.map((t) => t.grupo)).size;
  return (
    <div className="mapa" ref={mapa} style={{ "--itens": itens } as CSSProperties}>
      <svg aria-hidden="true">
        {linhas.map((l) => <path key={l.d} d={l.d} className={l.ativa ? "on" : undefined} />)}
      </svg>
      <div className="raiz f" aria-hidden="true">O que<br />estudar</div>
      {trilhas.map((t, i) => (
        <Fragment key={t.id}>
          {t.grupo !== trilhas[i - 1]?.grupo && <h2 className="grupo">{t.grupo}</h2>}
          <button className={t.id === aberta ? "tema on" : "tema"} aria-expanded={t.id === aberta} onClick={() => abrir(t.id)}>
            {t.nome}
            <small>
              {`${progresso ? t.aulas.filter((a) => aulaFeita(progresso, a.id)).length : 0} de ${t.aulas.length} aulas`}
            </small>
          </button>
          {t.id === aberta && (
            <div className="folhas">
              <ListaAulas aulas={t.aulas} />
              {t.temProjeto && <Link className="folha" href={`/trilhas/${t.id}`} prefetch={false}>Projeto da trilha</Link>}
            </div>
          )}
        </Fragment>
      ))}
    </div>
  );
}
