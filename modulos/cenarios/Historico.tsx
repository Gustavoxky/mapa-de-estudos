"use client";
import Link from "next/link";
import { dependencia, sugerir, tentativasDe, type Assunto } from "@/modulos/cenarios/desempenho";
import { comAjudas, duracao } from "@/modulos/cenarios/feitas";
import type { Tentativa } from "@/modulos/progresso/progresso";
import { useProgresso } from "@/modulos/progresso/usar-progresso";

/** O que treinar, só quando há um motivo para sugerir. */
export function Sugerido({ assuntos, comLink = false }: { assuntos: Assunto[]; comLink?: boolean }) {
  const progresso = useProgresso(), s = progresso && sugerir(assuntos, progresso, Date.now());
  return s && (
    <p className="sugerido" data-cor={s.assunto.cor}>
      <span><b>{`Para treinar ${s.assunto.nome}:`}</b> <Link href={`/cenarios/${s.cenario.id}`}>{s.cenario.nome}</Link>. {s.motivo}</span>
      {comLink && <Link href="/cenarios/historico">Ver o histórico</Link>}
    </p>
  );
}

const nivel = (d: number) => (d === 0 ? "sozinho" : d < 1 ? "ajuda" : "guiado");
const dia = (t: number) => new Date(t).toLocaleDateString("pt-BR");
function dizer(x: Tentativa) {
  const tempo = x.seg === undefined ? "" : ` em ${duracao(x.seg)}`;
  if (x.tipo === "plantao") return x.ok ? `plantão resolvido${tempo}` : `plantão sem solução${tempo && `, desistiu${tempo}`}`;
  return `concluído ${x.ajudas === undefined ? "com tudo à mostra" : comAjudas(x.ajudas)}${tempo}`;
}

export function Historico({ assuntos }: { assuntos: Assunto[] }) {
  const progresso = useProgresso();
  if (!progresso) return null;
  const com = assuntos.map((a) => ({ a, todas: tentativasDe(progresso, a) })).filter((x) => x.todas.length);
  if (!com.length) return <p>Nada por aqui ainda. Conclua um <Link href="/cenarios">cenário</Link> ou um <Link href="/cenarios/plantao">plantão</Link>, e cada tentativa aparece nesta página.</p>;
  return (
    <>
      <p className="legenda"><span className="marca-vez" data-nivel="sozinho" /> sem ajuda <span className="marca-vez" data-nivel="ajuda" /> com alguma ajuda <span className="marca-vez" data-nivel="guiado" /> com tudo à mostra ou sem solução</p>
      <Sugerido assuntos={assuntos} />
      {com.map(({ a, todas }) => (
        <section key={a.nome} className="historico" data-cor={a.cor}>
          <h2>{a.nome} <small>{`${todas.filter((x) => dependencia(x, 1) === 0).length} de ${todas.length} sem ajuda`}</small></h2>
          {a.cenarios.map((c) => {
            const vezes = todas.filter((x) => x.id === c.id), ultima = vezes.at(-1);
            if (!ultima) return null;
            const tempos = vezes.filter((x) => x.tipo === "cenario" && x.seg !== undefined).map((x) => duracao(x.seg!));
            return (
              <details key={c.id}>
                <summary>
                  <b>{c.nome}</b>{" "}
                  <span className="vezes" aria-hidden="true">{vezes.slice(-12).map((x) => <i key={`${x.tipo}${x.t}`} className="marca-vez" data-nivel={nivel(dependencia(x, c.etapas))} />)}</span>{" "}
                  <small>{`${vezes.length} ${vezes.length === 1 ? "vez" : "vezes"}, a última em ${dia(ultima.t)}${tempos.length > 1 ? `; de ${tempos[0]} para ${tempos.at(-1)}` : ""}`}</small>
                </summary>
                <ol>{vezes.map((x) => <li key={`${x.tipo}${x.t}`}><time dateTime={new Date(x.t).toISOString()}>{dia(x.t)}</time> {dizer(x)}</li>)}</ol>
                <p><Link href={`/cenarios/${c.id}`}>Abrir o cenário</Link></p>
              </details>
            );
          })}
        </section>
      ))}
    </>
  );
}
