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
        {!todos && <button className="b" onClick={() => setTodos(true)}>Revisar todos os cartões</button>}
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
      <div className="cartao">
        <Link href={`/aulas/${cartao.aula.id}`}>{cartao.aula.nome}</Link>
        <p className="f">{cartao.pergunta}</p>
        <div aria-live="polite">{aberto === cartao.id && cartao.resposta}</div>
      </div>
      <div className="linha">
        {aberto === cartao.id ? (
          <>
            <button key="errei" className="b s" onClick={() => julgar(false)}>Errei</button>
            <button key="acertei" className="b" autoFocus onClick={() => julgar(true)}>Acertei</button>
          </>
        ) : (
          <button key={cartao.id} className="b" autoFocus={respondeu} onClick={() => setAberto(cartao.id)}>Ver resposta</button>
        )}
      </div>
    </>
  );
}
