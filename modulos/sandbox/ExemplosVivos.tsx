"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Executor } from "@/modulos/sandbox/Executor";
import type { Linguagem } from "@/modulos/sandbox/motor";

function Copiar({ bloco }: { bloco: HTMLElement }) {
  const [aviso, setAviso] = useState("");
  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 2000);
    return () => clearTimeout(t);
  }, [aviso]);
  const copiar = () => navigator.clipboard.writeText(bloco.textContent!.trimEnd()).then(() => setAviso("Copiado"), () => setAviso("Não copiou"));
  return <button type="button" onClick={copiar} aria-label={aviso || "Copiar o código"}><span aria-live="polite">{aviso || "Copiar"}</span></button>;
}

type Exemplo = { lugar: HTMLElement; bloco: HTMLElement; linguagem: Linguagem; original: string };

function Exemplo({ bloco, linguagem, original }: Exemplo) {
  const [aberto, setAberto] = useState(false);
  const [codigo, setCodigo] = useState(original);
  useEffect(() => { bloco.hidden = aberto; }, [aberto, bloco]);
  if (!aberto) return <button type="button" className="abrir" onClick={() => setAberto(true)}>Executar e editar</button>;
  return <Executor linguagem={linguagem} original={original} codigo={codigo} aoMudar={setCodigo} aoFechar={() => setAberto(false)} executarAoAbrir />;
}

/** Põe um botão de copiar em cada bloco de código e liga um editor aos que o build marcou como executáveis. Sem JavaScript, a aula fica como sempre foi. */
export function ExemplosVivos() {
  const [exemplos, setExemplos] = useState<Exemplo[]>([]);
  const [copias, setCopias] = useState<{ lugar: HTMLElement; bloco: HTMLElement }[]>([]);
  useEffect(() => {
    // fora do <pre>, para o botão não rolar com o código nem entrar no texto copiado
    const novas = [...document.querySelectorAll<HTMLElement>(".texto pre")].map((bloco) => {
      const lugar = document.createElement("div");
      lugar.className = "copiar";
      bloco.before(lugar);
      return { lugar, bloco };
    });
    setCopias(novas);
    setExemplos([...document.querySelectorAll<HTMLElement>(".texto [data-executar]")].map((lugar) => {
      const bloco = lugar.previousElementSibling as HTMLElement;
      const seguinte = lugar.nextElementSibling;
      const demonstracao = seguinte?.classList.contains("demonstracao") ? `\n\n${seguinte.textContent!.trimEnd()}` : "";
      return { lugar, bloco, linguagem: lugar.dataset.executar as Linguagem, original: bloco.textContent!.trimEnd() + demonstracao };
    }));
    return () => novas.forEach((n) => n.lugar.remove());
  }, []);
  return [
    ...copias.map((c, i) => createPortal(<Copiar bloco={c.bloco} />, c.lugar, `copia-${i}`)),
    ...exemplos.map((e, i) => createPortal(<Exemplo {...e} />, e.lugar, String(i))),
  ];
}
