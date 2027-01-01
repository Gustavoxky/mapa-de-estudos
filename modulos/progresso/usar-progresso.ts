"use client";
import { useSyncExternalStore } from "react";
import { lerProgresso, vazio, type Progresso } from "@/modulos/progresso/progresso";

export const CHAVE = "mapa-estudos-v1";

let reserva: string | null = null; // usada quando o navegador recusa gravar
let texto: string | null = null;
let atual: Progresso = vazio;
const ouvintes = new Set<() => void>();

function lerTexto(): string | null {
  if (reserva !== null) return reserva;
  try {
    return localStorage.getItem(CHAVE);
  } catch {
    return null;
  }
}

/** Devolve o mesmo objeto enquanto o texto gravado não mudar, como o React exige. */
function ler(): Progresso {
  const novo = lerTexto();
  if (novo !== texto) {
    texto = novo;
    atual = lerProgresso(novo);
  }
  return atual;
}

function assinar(avisar: () => void) {
  ouvintes.add(avisar);
  window.addEventListener("storage", avisar);
  return () => {
    ouvintes.delete(avisar);
    window.removeEventListener("storage", avisar);
  };
}

/** Lê de novo antes de mudar, para não apagar o que outra aba gravou. */
export function mudarProgresso(mudar: (p: Progresso) => Progresso) {
  const novo = JSON.stringify(mudar(ler()));
  try {
    localStorage.setItem(CHAVE, novo);
    reserva = null;
  } catch {
    reserva = novo;
  }
  ouvintes.forEach((avisar) => avisar());
}

/** null enquanto a página ainda é a que veio do servidor. */
export function useProgresso(): Progresso | null {
  return useSyncExternalStore<Progresso | null>(assinar, ler, () => null);
}
