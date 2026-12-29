"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Executor } from "@/componentes/Executor";
import type { Linguagem } from "@/lib/sandbox";

type Exemplo = { lugar: HTMLElement; bloco: HTMLElement; linguagem: Linguagem; original: string };

function Exemplo({ bloco, linguagem, original }: Exemplo) {
  const [aberto, setAberto] = useState(false);
  const [codigo, setCodigo] = useState(original);
  useEffect(() => { bloco.hidden = aberto; }, [aberto, bloco]);
  if (!aberto) return <button type="button" className="abrir" onClick={() => setAberto(true)}>Executar e editar</button>;
  return <Executor linguagem={linguagem} original={original} codigo={codigo} aoMudar={setCodigo} aoFechar={() => setAberto(false)} executarAoAbrir />;
}

/** Liga um editor a cada exemplo que o build marcou como executável. Sem JavaScript, a aula fica como sempre foi. */
export function ExemplosVivos() {
  const [exemplos, setExemplos] = useState<Exemplo[]>([]);
  useEffect(() => {
    setExemplos([...document.querySelectorAll<HTMLElement>(".texto [data-executar]")].map((lugar) => {
      const bloco = lugar.previousElementSibling as HTMLElement;
      const seguinte = lugar.nextElementSibling;
      const demonstracao = seguinte?.classList.contains("demonstracao") ? `\n\n${seguinte.textContent!.trimEnd()}` : "";
      return { lugar, bloco, linguagem: lugar.dataset.executar as Linguagem, original: bloco.textContent!.trimEnd() + demonstracao };
    }));
  }, []);
  return exemplos.map((e, i) => createPortal(<Exemplo {...e} />, e.lugar, String(i)));
}
