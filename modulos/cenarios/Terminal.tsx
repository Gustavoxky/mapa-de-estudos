"use client";
import "@xterm/xterm/css/xterm.css";
import { useEffect, useRef } from "react";
import { pedir } from "@/modulos/cenarios/usar-local";

/** Um terminal de verdade dentro do contêiner. Continua vivo quando a aba some; fecha com a página. */
export function Terminal({ cenario, servico, visivel }: { cenario: string; servico: string; visivel: boolean }) {
  const lugar = useRef<HTMLDivElement>(null);
  const ajustar = useRef<(() => void) | null>(null);

  useEffect(() => {
    const parar = new AbortController();
    let limpar = () => {};
    void (async () => {
      const [{ Terminal: Tela }, { FitAddon }] = await Promise.all([import("@xterm/xterm"), import("@xterm/addon-fit")]);
      if (parar.signal.aborted) return;
      const cor = (nome: string) => getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
      const tela = new Tela({
        fontFamily: `${getComputedStyle(document.documentElement).getPropertyValue("--f-codigo")}, monospace`, fontSize: 14, cursorBlink: true, scrollback: 5000,
        theme: { background: cor("--codigo"), foreground: cor("--texto"), cursor: cor("--verde"), selectionBackground: cor("--linha") },
      });
      const medidor = new FitAddon();
      tela.loadAddon(medidor);
      tela.open(lugar.current!);
      let sessao: string | null = null, fila = "", enviando = false;
      // Um pedido por vez: assim as teclas chegam na ordem em que foram digitadas.
      const enviar = async () => {
        if (enviando || !sessao) return;
        enviando = true;
        while (fila && sessao) { const dados = fila; fila = ""; await pedir(`terminal/${sessao}`, { dados }).catch(() => {}); }
        enviando = false;
      };
      const conectar = async () => {
        fila = "";
        try {
          const r = await pedir(`cenarios/${cenario}/terminal`, { servico, colunas: tela.cols, linhas: tela.rows }, parar.signal);
          sessao = r.headers.get("x-sessao");
          const leitor = r.body!.getReader();
          for (;;) { const { done, value } = await leitor.read(); if (done) break; tela.write(value); }
        } catch (e) { if (parar.signal.aborted) return; tela.write(`${(e as Error).message}\r\n`); }
        sessao = null;
        tela.write("\r\n\x1b[33mSessão encerrada. Enter abre outra.\x1b[0m\r\n");
      };
      tela.onData((d) => { if (sessao) { fila += d; void enviar(); } else if (d === "\r") void conectar(); });
      tela.onResize(({ cols, rows }) => { if (sessao) void pedir(`terminal/${sessao}`, { colunas: cols, linhas: rows }).catch(() => {}); });
      ajustar.current = () => { if (lugar.current?.offsetParent) medidor.fit(); };
      ajustar.current();
      const olho = new ResizeObserver(() => ajustar.current?.());
      olho.observe(lugar.current!);
      limpar = () => { olho.disconnect(); tela.dispose(); };
      tela.focus();
      void conectar();
    })();
    return () => { parar.abort(); limpar(); ajustar.current = null; };
  }, [cenario, servico]);
  useEffect(() => { if (visivel) ajustar.current?.(); }, [visivel]);

  return <div className="console" ref={lugar} hidden={!visivel} role="group" aria-label={`Terminal de ${servico}`} />;
}
