"use client";
import Link from "next/link";
import { useState } from "react";
import { paraRevisar, responder, type CartaoDeAula } from "@/lib/progresso";
import { mudarProgresso, useProgresso } from "@/lib/usar-progresso";

export function Revisao({ cartoes }: { cartoes: CartaoDeAula[] }) {
  const progresso = useProgresso();
  const [agora, setAgora] = useState(() => Date.now());
  const [todos, setTodos] = useState(false);
  const [aberto, setAberto] = useState<string | null>(null);
  const [respondeu, setRespondeu] = useState(false);

  if (!progresso) return <h1>Revisão</h1>;
  const fila = paraRevisar(cartoes, progresso, agora, todos);
  const cartao = fila[0];

  if (!cartao) {
    return (
      <>
        <h1>Nada para revisar agora</h1>
        <p className="sub">Conclua uma aula para liberar os cartões dela{todos ? "." : ", ou comece já com todos os cartões."}</p>
        {!todos && <button className="botao" onClick={() => setTodos(true)}>Revisar todos os cartões</button>}
      </>
    );
  }

  const julgar = (acertou: boolean) => {
    const instante = Date.now();
    mudarProgresso((p) => responder(p, cartao.id, acertou, instante));
    setAgora(instante);
    setAberto(null);
    setRespondeu(true);
  };
  return (
    <>
      <h1>Revisão</h1>
      <p className="sub">{`${fila.length} ${fila.length === 1 ? "cartão" : "cartões"} para hoje. Responda em voz alta antes de ver.`}</p>
      <div className="cartao" data-cor={cartao.aula.cor}>
        <Link href={`/aulas/${cartao.aula.id}`}>{cartao.aula.nome}</Link>
        <p className="pergunta">{cartao.pergunta}</p>
        <div className="resposta" aria-live="polite">{aberto === cartao.id && cartao.resposta}</div>
      </div>
      <div className="acoes">
        {aberto === cartao.id ? (
          <>
            <button key="errei" className="botao leve" onClick={() => julgar(false)}>Errei</button>
            <button key="acertei" className="botao" autoFocus onClick={() => julgar(true)}>Acertei</button>
          </>
        ) : (
          <button key={cartao.id} className="botao" autoFocus={respondeu} onClick={() => setAberto(cartao.id)}>Ver resposta</button>
        )}
      </div>
    </>
  );
}
