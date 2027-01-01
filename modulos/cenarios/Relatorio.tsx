"use client";
import Link from "next/link";
import { partes, perguntas, type Parte, type Textos } from "@/modulos/cenarios/relatorios";
import type { Relatorio } from "@/modulos/progresso/progresso";

type Aula = { id: string; nome: string };
export const vazios: Textos = { causa: "", impacto: "", evitar: "" };

export function Escrever({ textos, mudar, comparar, pular, aula }: { textos: Textos; mudar: (t: Textos) => void; comparar: () => void; pular: () => void; aula?: Aula }) {
  return (
    <form className="relatorio" onSubmit={(e) => { e.preventDefault(); comparar(); }}>
      <h3>Antes de ver o que era, escreva o relatório</h3>
      <p className="sub">O tempo já parou, e as máquinas continuam no ar se você quiser medir algo.{aula && <> Teoria: <Link href={`/aulas/${aula.id}`}>{aula.nome}</Link>.</>}</p>
      {partes.map((p) => (
        <div key={p}>
          <label htmlFor={`relatorio-${p}`}>{perguntas[p].titulo}</label>
          <small id={`ajuda-${p}`}>{perguntas[p].ajuda}</small>
          <textarea id={`relatorio-${p}`} aria-describedby={`ajuda-${p}`} rows={3} required maxLength={4000} value={textos[p]} onChange={(e) => mudar({ ...textos, [p]: e.target.value })} />
        </div>
      ))}
      <div className="acoes">
        <button type="submit" className="botao" disabled={partes.some((p) => !textos[p].trim())}>Comparar com a referência</button>
        <button type="button" className="botao leve" onClick={pular}>Pular e ver o que era</button>
      </div>
    </form>
  );
}

/** Os pontos de referência; com `textos`, ao lado do que a pessoa escreveu e com o que ela marca. */
export function Comparar({ pontos, textos, citados, marcar }: { pontos: Record<Parte, string[]>; textos?: Textos; citados: string[]; marcar: (citados: string[]) => void }) {
  const total = partes.flatMap((p) => pontos[p]).length;
  return (
    <div className="relatorio">
      <h3>{textos ? "O seu relatório e a referência" : "O que um bom relatório diria"}</h3>
      {textos && <p className="sub" role="status">{`Marque o que você já tinha dito, mesmo com outras palavras: ${citados.length} de ${total}.`}</p>}
      {partes.map((p) => (
        <section key={p}>
          <h4>{perguntas[p].titulo}</h4>
          {textos && <blockquote>{textos[p]}</blockquote>}
          <ul className={textos ? "pontos" : undefined}>
            {pontos[p].map((x) => <li key={x}>{textos ? <label><input type="checkbox" checked={citados.includes(x)} onChange={(e) => marcar(e.target.checked ? [...citados, x] : citados.filter((c) => c !== x))} /><span>{x}</span></label> : x}</li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}

export const placar = (r: Relatorio) => `${r.de - r.faltou.length} de ${r.de} pontos no relatório`;

/** Um relatório guardado, para reler. */
export function Guardado({ nome, r }: { nome: string; r: Relatorio }) {
  return (
    <details className="relatorio">
      <summary>{nome} <small>{placar(r)}</small></summary>
      {partes.map((p) => <section key={p}><h4>{perguntas[p].titulo}</h4><blockquote>{r[p]}</blockquote></section>)}
      {r.faltou.length > 0 && <section><h4>O que faltou</h4><ul>{r.faltou.map((x) => <li key={x}>{x}</li>)}</ul></section>}
    </details>
  );
}
