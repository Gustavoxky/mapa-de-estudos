"use client";
import Link from "next/link";
import { useState } from "react";
import { Executor } from "@/modulos/sandbox/Executor";
import { conferir } from "@/modulos/exercicios/conferir";
import type { Exercicio as Dados } from "@/modulos/exercicios/exercicios";
import { exercicioFeito, guardarExercicio } from "@/modulos/progresso/progresso";
import { mudarProgresso, useProgresso } from "@/modulos/progresso/usar-progresso";

type Props = { exercicio: Dados; base?: string; proximo?: { id: string; nome: string } };

export function Exercicio({ exercicio, base, proximo }: Props) {
  const { id, linguagem, inicio, solucao, dicas } = exercicio;
  const progresso = useProgresso();
  const [vistas, setVistas] = useState(0);
  const feito = !!progresso && exercicioFeito(progresso, id);
  const guardar = (codigo: string, passou = false) => mudarProgresso((p) => guardarExercicio(p, id, codigo, passou, Date.now()));
  return (
    <>
      <Executor linguagem={linguagem} original={inicio} codigo={progresso?.ex?.[id]?.codigo ?? inicio} aoMudar={guardar}
        conferir={async (codigo, escrever) => {
          const resultado = await conferir(exercicio, codigo, escrever);
          if (resultado === "passou") guardar(codigo, true);
          return resultado;
        }} />
      {feito && (
        <p className="feito">Exercício resolvido. {proximo && <Link href={`/exercicios/${proximo.id}`}>{`Próximo: ${proximo.nome}`}</Link>}</p>
      )}
      <div className="ajudas">
        <div aria-live="polite">
          {/* HTML gerado no build a partir de conteudo/exercicios.md */}
          {dicas.slice(0, vistas).map((d, i) => <div key={i} className="dica" dangerouslySetInnerHTML={{ __html: d }} />)}
        </div>
        {vistas < dicas.length && (
          <button type="button" className="botao leve" onClick={() => setVistas(vistas + 1)}>{`Mostrar uma dica (${vistas + 1} de ${dicas.length})`}</button>
        )}
        <details>
          <summary>Ver uma solução</summary>
          <pre tabIndex={0} data-solucao><code>{solucao}</code></pre>
        </details>
        {base && (
          <details>
            <summary>Ver o banco de exemplo</summary>
            <p>Cada execução recomeça deste banco. A correção também testa com outras linhas.</p>
            <pre tabIndex={0}><code>{base}</code></pre>
          </details>
        )}
      </div>
    </>
  );
}
