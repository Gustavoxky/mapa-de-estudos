"use client";
import { useRef, useState } from "react";
import { contar, juntar, lerProgresso, vazio } from "@/modulos/progresso/progresso";
import { mudarProgresso, useProgresso } from "@/modulos/progresso/usar-progresso";

const conta = (n: number, um: string, muitos: string) => `${n} ${n === 1 ? um : muitos}`;

/** O progresso fica só no navegador: a cópia protege dele e leva os estudos para outro aparelho. */
export function Copia() {
  const progresso = useProgresso();
  const [aviso, setAviso] = useState("");
  const arquivo = useRef<HTMLInputElement>(null);

  const baixar = () => {
    const endereco = URL.createObjectURL(new Blob([JSON.stringify(progresso ?? vazio)], { type: "application/json" }));
    const hoje = new Date();
    const dia = [hoje.getFullYear(), hoje.getMonth() + 1, hoje.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
    Object.assign(document.createElement("a"), { href: endereco, download: `mapa-de-estudos-${dia}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(endereco), 10_000);
    setAviso("Cópia baixada.");
  };
  const restaurar = async (f: File) => {
    const copia = lerProgresso(await f.text());
    const { aulas, cartoes, exercicios, cenarios } = contar(copia);
    if (![copia.done, copia.cards, copia.ex ?? {}, copia.cen ?? {}, copia.pla ?? {}, copia.pen ?? {}, copia.prs ?? {}].some((x) => Object.keys(x).length)) return setAviso("Não encontrei progresso neste arquivo. Nada mudou.");
    mudarProgresso((p) => juntar(p, copia));
    setAviso(`Cópia restaurada: ${conta(aulas, "aula", "aulas")}, ${conta(cartoes, "cartão", "cartões")}, ${conta(exercicios, "exercício", "exercícios")} e ${conta(cenarios, "cenário", "cenários")}. O que já estava aqui foi mantido.`);
  };
  return (
    <div className="copia">
      <span>Progresso salvo neste navegador</span>
      <button type="button" onClick={baixar} disabled={!progresso}>Baixar uma cópia</button>
      <button type="button" onClick={() => arquivo.current?.click()} disabled={!progresso}>Restaurar uma cópia</button>
      <input ref={arquivo} type="file" accept=".json,application/json" hidden aria-label="Arquivo da cópia"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void restaurar(f); }} />
      <span role="status">{aviso}</span>
    </div>
  );
}
