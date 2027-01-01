"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { Resultado } from "@/lib/conferir";
import { executar, parar, precisaCarregar, type Linguagem } from "@/lib/sandbox";

type Props = {
  linguagem: Linguagem;
  original: string;
  codigo: string;
  aoMudar: (codigo: string) => void;
  aoFechar?: () => void;
  executarAoAbrir?: boolean;
  /** Nos exercícios: corrige o código. Vira a ação principal. */
  conferir?: (codigo: string, escrever: (texto: string) => void) => Promise<Resultado>;
};
const NOMES = { python: "Python", sql: "PostgreSQL" };

export function Executor({ linguagem, original, codigo, aoMudar, aoFechar, executarAoAbrir, conferir }: Props) {
  const [estado, setEstado] = useState<"parado" | "carregando" | "rodando">("parado");
  const [saida, setSaida] = useState<string | null>(null);
  const [fim, setFim] = useState<Resultado | null>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const sairComTab = useRef(false);
  const vivo = useRef(true);
  const id = useId();

  const rodar = async (acao: NonNullable<Props["conferir"]> = (c, escrever) => executar(linguagem, c, escrever)) => {
    let texto = "";
    setSaida("");
    setFim(null);
    setEstado(precisaCarregar(linguagem) ? "carregando" : "rodando");
    const resultado = await acao(codigo, (parte) => {
      texto += parte;
      if (vivo.current) { setSaida(texto); setEstado("rodando"); }
    });
    if (!vivo.current) return;
    if (resultado === "parado") texto += "Execução interrompida.\n";
    setSaida(texto || "Nada para executar.\n");
    setFim(resultado);
    setEstado("parado");
  };

  useEffect(() => {
    vivo.current = true;
    if (executarAoAbrir) { editor.current?.focus({ preventScroll: true }); void rodar(); }
    return () => { vivo.current = false; };
    // só ao abrir
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const teclar = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const { value, selectionStart: i } = e.currentTarget;
    const inserir = (texto: string) => { e.preventDefault(); document.execCommand("insertText", false, texto); };
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (estado === "parado") void rodar(conferir); }
    else if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      const linha = value.slice(value.lastIndexOf("\n", i - 1) + 1, i);
      const recuo = /^ */.exec(linha)![0] + (linguagem === "python" && linha.trimEnd().endsWith(":") ? "    " : "");
      if (recuo) inserir(`\n${recuo}`);
    } else if (e.key === "Tab" && !e.shiftKey && !sairComTab.current) inserir(linguagem === "python" ? "    " : "  ");
    if (e.key !== "Shift") sairComTab.current = e.key === "Escape";
  };

  return (
    <div className="executor">
      <label className="oculto" htmlFor={id}>{`Código em ${NOMES[linguagem]}`}</label>
      <textarea ref={editor} id={id} value={codigo} onChange={(e) => aoMudar(e.target.value)} onKeyDown={teclar}
        rows={Math.min(Math.max(codigo.split("\n").length, 4), 28)} wrap="off" spellCheck={false} autoCapitalize="off" autoComplete="off" autoCorrect="off"
        aria-describedby={`${id}-ajuda`} />
      <div className="comandos">
        {estado === "parado"
          ? (
            <>
              {conferir && <button type="button" className="principal" onClick={() => rodar(conferir)}>Conferir</button>}
              <button type="button" className={conferir ? undefined : "principal"} onClick={() => rodar()}>Executar</button>
            </>
          )
          : <button type="button" className="principal" onClick={() => parar(linguagem)}>Parar</button>}
        <button type="button" onClick={() => aoMudar(original)} disabled={codigo === original}>Restaurar</button>
        {aoFechar && <button type="button" onClick={aoFechar}>Fechar</button>}
        <small id={`${id}-ajuda`}>{`Ctrl ou ⌘ + Enter ${conferir ? "confere" : "executa"}. Esc e depois Tab sai do editor.`}</small>
      </div>
      <div role="status" className="situacao">
        {estado === "carregando" && `Preparando o ${NOMES[linguagem]}. A primeira vez demora alguns segundos.`}
        {estado === "rodando" && "Executando…"}
        {fim === "ok" && "Terminou sem erros."}
        {fim === "erro" && "Terminou com erro."}
        {fim === "passou" && "Certo! Todos os testes passaram."}
        {fim === "falhou" && "Ainda não. Veja abaixo o que cada teste esperava."}
        {fim === "parado" && "Parado."}
      </div>
      {!!saida && <pre className="saida" data-fim={fim ?? undefined} tabIndex={0} aria-label="Resultado"><code>{saida.trimEnd()}</code></pre>}
    </div>
  );
}
