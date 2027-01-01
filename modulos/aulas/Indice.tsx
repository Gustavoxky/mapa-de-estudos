"use client";
import { useEffect, useState } from "react";
import type { Secao } from "@/modulos/aulas/markdown";

function Lista({ secoes, atual }: { secoes: Secao[]; atual?: string }) {
  return (
    <nav aria-label="Nesta aula">
      <ol>{secoes.map((s) => <li key={s.id}><a href={`#${s.id}`} aria-current={s.id === atual ? "location" : undefined}>{s.nome}</a></li>)}</ol>
    </nav>
  );
}

/** A última seção cujo título já passou pelo alto da tela. */
function useSecaoAtual(secoes: Secao[]) {
  const [atual, setAtual] = useState<string>();
  useEffect(() => {
    let pedido = 0;
    const ver = () => {
      pedido = 0;
      const noFim = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      setAtual(secoes.findLast((s) => noFim || (document.getElementById(s.id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.3)?.id);
    };
    const rolar = () => { pedido ||= requestAnimationFrame(ver); };
    ver();
    addEventListener("scroll", rolar, { passive: true });
    return () => { removeEventListener("scroll", rolar); cancelAnimationFrame(pedido); };
  }, [secoes]);
  return atual;
}

/** Ao lado do texto em telas largas; recolhido no início da aula nas estreitas. O CSS mostra um dos dois. */
export function Indice({ secoes }: { secoes: Secao[] }) {
  const atual = useSecaoAtual(secoes);
  if (secoes.length < 2) return null;
  return (
    <>
      <details className="indice estreito"><summary>Nesta aula</summary><Lista secoes={secoes} /></details>
      <aside className="indice largo"><p>Nesta aula</p><Lista secoes={secoes} atual={atual} /></aside>
    </>
  );
}
