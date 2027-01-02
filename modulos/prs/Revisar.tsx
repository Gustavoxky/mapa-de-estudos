"use client";
import { Fragment, useId, useState } from "react";
import { encontrados } from "@/modulos/prs/comparar";
import type { Achado, Decisao, Peso, Pr } from "@/modulos/prs/prs";
import type { Comentario } from "@/modulos/progresso/progresso";
import { mudarPr } from "@/modulos/progresso/progresso";
import { mudarProgresso, useProgresso } from "@/modulos/progresso/usar-progresso";

const PESOS: [Peso, string][] = [["impede", "precisa mudar antes de entrar"], ["sugestão", "ficaria melhor, e não segura"], ["curiosidade", "uma pergunta"]];
const DECISOES: [Decisao, string][] = [["aprovar", "Aprovar"], ["mudancas", "Pedir mudanças"]];

function Comentar({ onde, atual, guardar, fechar, apagar }: { onde: string; atual?: Comentario; guardar: (c: Comentario) => void; fechar: () => void; apagar: () => void }) {
  const [peso, setPeso] = useState<Peso>((atual?.peso as Peso) ?? "impede"), [texto, setTexto] = useState(atual?.texto ?? ""), id = useId();
  return (
    <form className="comentar" onSubmit={(e) => { e.preventDefault(); guardar({ peso, texto: texto.trim() }); }}>
      <label htmlFor={id}>{`Comentário em ${onde}`}</label>
      <textarea id={id} rows={3} maxLength={2000} autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") fechar(); }} />
      <fieldset>
        <legend className="oculto">Peso</legend>
        {PESOS.map(([p, ajuda]) => <label key={p}><input type="radio" name={`${id}-peso`} checked={peso === p} onChange={() => setPeso(p)} /><span><b>{p}</b> <small>{ajuda}</small></span></label>)}
      </fieldset>
      <div className="acoes">
        <button type="submit" className="botao" disabled={!texto.trim()}>Comentar</button>
        <button type="button" className="botao leve" onClick={fechar}>Cancelar</button>
        {atual && <button type="button" className="botao leve" onClick={apagar}>Apagar</button>}
      </div>
    </form>
  );
}

function Referencia({ a, children }: { a: Achado; children?: React.ReactNode }) {
  return (
    <article>
      <h4>{a.peso && <span className="peso" data-peso={a.peso}>{a.peso}</span>} {a.nome}</h4>
      <p><a href={`#linha-${a.linha}`}>{a.onde}</a></p>
      {/* HTML gerado no build a partir de conteudo/prs/ */}
      <div className="texto" dangerouslySetInnerHTML={{ __html: a.html }} />
      {children}
    </article>
  );
}

export function Revisar({ pr }: { pr: Pr }) {
  const guardado = useProgresso()?.prs?.[pr.id], comentarios = guardado?.comentarios ?? {}, enviado = guardado?.decisao;
  const [aberta, setAberta] = useState<string | null>(null), [decisao, setDecisao] = useState<Decisao | null>(null);
  const mudar = (novo: Parameters<typeof mudarPr>[2]) => mudarProgresso((p) => mudarPr(p, pr.id, novo, Date.now()));
  const comentar = (linha: string, c?: Comentario) => { const { [linha]: _, ...resto } = comentarios; mudar({ comentarios: c ? { ...resto, [linha]: c } : resto }); setAberta(null); };
  const enviar = () => { mudar({ decisao: decisao!, v: true, de: pr.achados.length, achou: encontrados(pr.achados, Object.keys(comentarios)) }); setAberta(null); scrollTo({ top: 0, behavior: "instant" }); };
  const n = Object.keys(comentarios).length, achou = guardado?.achou ?? [], marcadas = new Set(enviado ? pr.achados.map((a) => a.linha) : []);
  const barrou = Object.entries(comentarios).filter(([, c]) => c.peso === "impede").map(([l]) => l), iscas = encontrados(pr.iscas, barrou);

  const diff = pr.arquivos.map((arq) => (
    <section key={arq.caminho} className="arquivo" aria-label={arq.caminho}>
      <h3>{arq.caminho}</h3>
      <div className="rolagem"><table>
        <thead className="oculto"><tr><th>Linha</th><th>Código</th></tr></thead>
        <tbody>
          {arq.linhas.map((l) => {
            const c = comentarios[l.id], onde = `${arq.caminho}, linha ${l.depois ?? l.antes}${l.tipo === "-" ? " removida" : ""}`;
            return (
              <Fragment key={l.id}>
                {l.pulo && <tr className="pulo"><td /><td>…</td></tr>}
                <tr id={`linha-${l.id}`} data-tipo={l.tipo === "+" ? "mais" : l.tipo === "-" ? "menos" : undefined} data-achado={marcadas.has(l.id) || undefined}>
                  <td>{enviado ? <span>{l.depois ?? l.antes}</span> : <button type="button" aria-label={`Comentar ${onde}`} aria-expanded={aberta === l.id} onClick={() => setAberta(aberta === l.id ? null : l.id)}>{l.depois ?? l.antes}</button>}</td>
                  <td><code><span aria-hidden="true">{l.tipo}</span>{l.tipo !== " " && <span className="oculto">{l.tipo === "+" ? "acrescentada: " : "removida: "}</span>}<span dangerouslySetInnerHTML={{ __html: l.html }} /></code></td>
                </tr>
                {aberta === l.id ? <tr className="nota"><td colSpan={2}><Comentar onde={onde} atual={c} guardar={(x) => comentar(l.id, x)} fechar={() => setAberta(null)} apagar={() => comentar(l.id)} /></td></tr>
                  : c && <tr className="nota"><td colSpan={2}><div className="comentario"><span className="peso" data-peso={c.peso}>{c.peso}</span><p>{c.texto}</p>{!enviado && <button type="button" onClick={() => setAberta(l.id)}>Editar</button>}</div></td></tr>}
              </Fragment>
            );
          })}
        </tbody>
      </table></div>
    </section>
  ));

  if (!enviado) return (
    <>
      <h2>Mudanças</h2>
      <p className="sub">Toque no número de uma linha para comentar. A referência só aparece depois que você decidir.</p>
      {diff}
      <form className="decidir" onSubmit={(e) => { e.preventDefault(); enviar(); }}>
        <h2>A sua decisão</h2>
        <p role="status">{n === 0 ? "Nenhum comentário até agora." : `${n} ${n === 1 ? "comentário" : "comentários"}, ${barrou.length} que ${barrou.length === 1 ? "impede" : "impedem"} a aprovação.`}</p>
        <fieldset><legend className="oculto">Decisão</legend>{DECISOES.map(([d, nome]) => <label key={d}><input type="radio" name="decisao" checked={decisao === d} onChange={() => setDecisao(d)} />{nome}</label>)}</fieldset>
        <button type="submit" className="botao" disabled={!decisao || aberta !== null}>Enviar e comparar</button>
        {aberta !== null && <p className="sub">Termine ou cancele o comentário aberto antes de enviar.</p>}
      </form>
    </>
  );
  const certa = enviado === pr.decisao, nomeDe = (d: string) => DECISOES.find(([x]) => x === d)![1].toLowerCase();
  return (
    <>
      <section className="referencia">
        <h2>Comparar</h2>
        <p className="veredito" data-passou={certa} role="status">{`Você decidiu ${nomeDe(enviado)}${certa ? ", como a referência." : `. A referência decide ${nomeDe(pr.decisao)}.`} ${achou.length} de ${pr.achados.length} achados.`}</p>
        <h3>O que havia para achar</h3>
        <p className="sub">O que você comentou perto da linha já vem marcado. Corrija se o seu comentário era sobre outra coisa.</p>
        {pr.achados.map((a) => (
          <Referencia key={a.nome} a={a}>
            <label className="achei"><input type="checkbox" checked={achou.includes(a.nome)} onChange={(e) => mudar({ achou: e.target.checked ? [...achou, a.nome] : achou.filter((x) => x !== a.nome) })} />Eu apontei isto</label>
          </Referencia>
        ))}
        <h3>O que parecia errado e está certo</h3>
        {iscas.length > 0 && <p className="veredito">{`Você pôs "impede" perto de ${iscas.length === 1 ? "um destes trechos" : `${iscas.length} destes trechos`}. Veja se era pelo mesmo motivo.`}</p>}
        {pr.iscas.map((a) => <Referencia key={a.nome} a={a} />)}
        <div className="acoes"><button type="button" className="botao leve" onClick={() => { setDecisao(null); mudar({ decisao: undefined, comentarios: {}, achou: [] }); scrollTo({ top: 0, behavior: "instant" }); }}>Revisar de novo, do zero</button></div>
      </section>
      <h2>As mudanças e os seus comentários</h2>
      {diff}
    </>
  );
}
