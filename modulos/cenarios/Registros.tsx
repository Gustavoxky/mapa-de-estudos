"use client";
import { useEffect, useRef, useState } from "react";
import { acompanhar, pedir } from "@/modulos/cenarios/usar-local";

const LIMITE = 60_000;

/** Os logs das máquinas, ao vivo. `chave` muda quando uma máquina cai ou volta, o que encerra o fluxo do Docker. */
export function Registros({ cenario, chave, visivel }: { cenario: string; chave: string; visivel: boolean }) {
  const [texto, setTexto] = useState("");
  const caixa = useRef<HTMLPreElement>(null);
  const noFim = useRef(true);
  useEffect(() => {
    const parar = new AbortController();
    setTexto("");
    pedir(`cenarios/${cenario}/logs`, undefined, parar.signal)
      .then((r) => acompanhar(r, (t) => setTexto((antes) => (antes + t).slice(-LIMITE))))
      .catch((e: Error) => { if (!parar.signal.aborted) setTexto(e.message); });
    return () => parar.abort();
  }, [cenario, chave]);
  useEffect(() => { if (noFim.current && caixa.current) caixa.current.scrollTop = caixa.current.scrollHeight; }, [texto, visivel]);
  return (
    <pre ref={caixa} className="registros" hidden={!visivel} tabIndex={0} aria-label="Logs das máquinas"
      onScroll={(e) => { const c = e.currentTarget; noFim.current = c.scrollHeight - c.scrollTop - c.clientHeight < 40; }}><code>{texto || "Sem logs ainda."}</code></pre>
  );
}
