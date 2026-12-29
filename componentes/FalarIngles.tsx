"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/** Prefere as vozes instaladas no aparelho: as outras enviam o texto pela internet. */
function voz(): SpeechSynthesisVoice | undefined {
  const inglesas = speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
  const nota = (v: SpeechSynthesisVoice) => Number(v.localService) * 4 + Number(/^en[-_]US/i.test(v.lang)) * 2 + Number(/samantha|ava|allison|aria|jenny/i.test(v.name));
  return inglesas.sort((a, b) => nota(b) - nota(a))[0];
}

/** Põe em cada bloco em inglês os botões para ouvi-lo com a voz do navegador. */
export function FalarIngles() {
  const [lugares, setLugares] = useState<HTMLElement[]>([]);
  const [falando, setFalando] = useState<string | null>(null);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.getVoices(); // alguns navegadores só carregam a lista depois do primeiro pedido
    setLugares([...document.querySelectorAll<HTMLElement>(".texto .falar")]);
    return () => speechSynthesis.cancel();
  }, []);

  const falar = (lugar: HTMLElement, chave: string, velocidade: number) => {
    speechSynthesis.cancel();
    if (falando === chave) return setFalando(null);
    document.querySelectorAll("audio").forEach((a) => a.pause());
    const frases = [...lugar.previousElementSibling!.querySelectorAll("p:not(.traducao)")].map((p) => p.textContent!);
    frases.forEach((frase, i) => {
      const fala = new SpeechSynthesisUtterance(frase);
      fala.lang = "en-US";
      fala.rate = velocidade;
      fala.voice = voz() ?? null;
      const acabou = () => setFalando((atual) => (atual === chave ? null : atual));
      if (i === frases.length - 1) fala.onend = acabou;
      fala.onerror = (e) => { if (e.error !== "canceled" && e.error !== "interrupted") acabou(); };
      speechSynthesis.speak(fala);
    });
    setFalando(chave);
  };
  return lugares.map((lugar, i) => createPortal(
    [["Ouvir em inglês", 0.95], ["Devagar", 0.65]].map(([nome, velocidade]) => {
      const chave = `${i}-${nome}`;
      return (
        <button key={chave} type="button" onClick={() => falar(lugar, chave, velocidade as number)}>{falando === chave ? "Parar" : nome}</button>
      );
    }), lugar, String(i)));
}
