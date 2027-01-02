"use client";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { cenariosVencidos, intervalo, paraRevisar, responder, type CartaoDeAula } from "@/modulos/progresso/progresso";
import { mudarProgresso, useProgresso } from "@/modulos/progresso/usar-progresso";

const conta = (n: number) => `${n} ${n === 1 ? "cartão" : "cartões"}`;
function prazo(ms: number) {
  const dias = ms / 86_400_000;
  return dias < 1 ? `volta em ${ms / 60_000} min` : `volta em ${dias} ${dias === 1 ? "dia" : "dias"}`;
}

export function Revisao({ cartoes }: { cartoes: CartaoDeAula[] }) {
  const progresso = useProgresso();
  const [agora, setAgora] = useState(() => Date.now());
  const [todos, setTodos] = useState(false);
  const [aberto, setAberto] = useState<string | null>(null);
  const [respondidos, setRespondidos] = useState(0);
  const id = useId();

  const fila = progresso ? paraRevisar(cartoes, progresso, agora, todos) : [];
  const cartao = fila[0];
  const mostrando = !!cartao && aberto === cartao.id;

  const julgar = (acertou: boolean) => {
    if (!cartao) return;
    const instante = Date.now();
    mudarProgresso((p) => responder(p, cartao.id, acertou, instante));
    setAgora(instante);
    setAberto(null);
    setRespondidos((n) => n + 1);
  };
  useEffect(() => {
    const teclar = (e: KeyboardEvent) => {
      if (!cartao || e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.("input, textarea, select")) return;
      if (mostrando && (e.key === "1" || e.key === "2")) julgar(e.key === "2");
      else if (!mostrando && e.key === " " && e.target === document.body) { e.preventDefault(); setAberto(cartao.id); }
    };
    addEventListener("keydown", teclar);
    return () => removeEventListener("keydown", teclar);
  });

  if (!progresso) return <h1>Revisão</h1>;
  if (!cartao) {
    return (
      <>
        <h1>{cenariosVencidos(progresso, agora).length ? "Nenhum cartão agora" : "Nada para revisar agora"}</h1>
        <p className="sub">
          {respondidos > 0 && `Você respondeu ${conta(respondidos)} nesta sessão. `}
          Conclua uma aula para liberar os cartões dela{todos ? "." : ", ou comece já com todos os cartões."}
        </p>
        <div className="acoes">
          <Link className={todos ? "botao" : "botao leve"} href="/">Ir para o início</Link>
          {!todos && <button className="botao" onClick={() => setTodos(true)}>Revisar todos os cartões</button>}
        </div>
      </>
    );
  }
  return (
    <>
      <h1>Revisão</h1>
      <p className="sub">{`${conta(fila.length)} para hoje. Responda em voz alta antes de ver.`}</p>
      <div className="sessao barra" aria-hidden="true"><i style={{ width: `${(respondidos / (respondidos + fila.length)) * 100}%` }} /></div>
      <div className="cartao" data-cor={cartao.aula.cor}>
        <Link href={`/${cartao.cenario ? "cenarios" : "aulas"}/${cartao.aula.id}`}>{cartao.aula.nome}</Link>
        <p className="pergunta">{cartao.pergunta}</p>
        <div className="resposta" aria-live="polite">{mostrando && cartao.resposta}</div>
        <div className="julgar">
          {mostrando ? (
            <>
              <button key="errei" className="botao leve" aria-describedby={`${id}-errei`} onClick={() => julgar(false)}>
                Errei <small id={`${id}-errei`} aria-hidden="true">{prazo(intervalo(progresso, cartao.id, false))}</small>
              </button>
              <button key="acertei" className="botao" aria-describedby={`${id}-acertei`} autoFocus onClick={() => julgar(true)}>
                Acertei <small id={`${id}-acertei`} aria-hidden="true">{prazo(intervalo(progresso, cartao.id, true))}</small>
              </button>
            </>
          ) : (
            <button key={cartao.id} className="botao" autoFocus={respondidos > 0} onClick={() => setAberto(cartao.id)}>Ver resposta</button>
          )}
        </div>
      </div>
      <p className="teclas">Teclado: <kbd>Espaço</kbd> mostra a resposta, <kbd>1</kbd> errei, <kbd>2</kbd> acertei.</p>
    </>
  );
}
