"use client";
import { useId, useState } from "react";
import type { Referencia } from "@/modulos/cenarios/respostas";
import { guardarPergunta, julgarPergunta } from "@/modulos/progresso/progresso";
import { mudarProgresso, useProgresso } from "@/modulos/progresso/usar-progresso";

/** A pergunta de uma etapa: a pessoa escreve, compara com a referência e diz se chegou ao essencial. */
export function Pensar({ id, pergunta, referencia }: { id: string; pergunta: string; referencia?: Referencia }) {
  const guardada = useProgresso()?.pen?.[id], campo = useId();
  const [rascunho, setRascunho] = useState<string | null>(null);
  const texto = rascunho ?? guardada?.texto ?? "", visto = guardada?.visto === true;
  const guardar = (ver: boolean) => mudarProgresso((p) => guardarPergunta(p, id, texto.trim(), ver, Date.now()));
  const julgar = (chegou: boolean) => mudarProgresso((p) => julgarPergunta(p, id, chegou, Date.now()));

  if (!referencia) return <p className="pensar"><b>Para pensar:</b> {pergunta}</p>;
  if (!visto) return (
    <form className="pensar relatorio" onSubmit={(e) => { e.preventDefault(); guardar(true); }}>
      <label htmlFor={campo}>Para pensar: <span>{pergunta}</span></label>
      <textarea id={campo} rows={3} maxLength={4000} value={texto} onChange={(e) => setRascunho(e.target.value)} onBlur={() => { if (rascunho !== null) guardar(false); }} />
      <div className="acoes">
        <button type="submit" className="botao leve" disabled={!texto.trim()}>Comparar com a referência</button>
        {!texto.trim() && <button type="button" className="botao leve" onClick={() => guardar(true)}>Ver sem escrever</button>}
      </div>
    </form>
  );
  return (
    <section className="pensar relatorio" aria-label="Para pensar">
      <p><b>Para pensar:</b> {pergunta}</p>
      {guardada.texto && <><h4>A sua resposta</h4><blockquote>{guardada.texto}</blockquote></>}
      <h4>O essencial</h4>
      <ul>{referencia.pontos.map((x) => <li key={x}>{x}</li>)}</ul>
      <p><b>Depende:</b> {referencia.depende}</p>
      <div className="acoes">
        {guardada.chegou === undefined ? (
          <>
            <button type="button" className="botao leve" onClick={() => julgar(false)}>Faltou o essencial</button>
            <button type="button" className="botao leve" onClick={() => julgar(true)}>Cheguei ao essencial</button>
          </>
        ) : <button type="button" className="botao leve" onClick={() => { setRascunho(null); guardar(false); }}>Responder de novo</button>}
      </div>
      <p role="status">{guardada.chegou === false && "Esta pergunta entrou na revisão."}{guardada.chegou && "Você marcou que chegou ao essencial."}</p>
    </section>
  );
}
