"use client";
import Link from "next/link";
import type { TrilhaDoMapa } from "@/modulos/navegacao/Mapa";
import { Regua } from "@/modulos/progresso/Regua";
import { aulaFeita, cenariosVencidos, contar, paraRevisar, perguntasVencidas, proximaAula, vazio } from "@/modulos/progresso/progresso";
import { useProgresso } from "@/modulos/progresso/usar-progresso";

type Totais = { exercicios: number; cenarios: number; plantao: number };

/** O que fazer agora e quanto já foi: a próxima aula, os cartões vencidos, o plantão e os números. */
export function Retomar({ trilhas, totais }: { trilhas: TrilhaDoMapa[]; totais: Totais }) {
  const progresso = useProgresso() ?? vazio;
  const aulas = trilhas.flatMap((t) => t.aulas);
  const feita = (a: { id: string }) => aulaFeita(progresso, a.id), feitas = aulas.filter(feita).length;
  const { exercicios, cenarios, plantoes } = contar(progresso);
  const proxima = proximaAula(trilhas, progresso);
  const cartoes = aulas.flatMap((aula) => Array.from({ length: aula.cartoes }, (_, i) => ({ id: `${aula.id}-${i + 1}`, aula })));
  const vencidos = paraRevisar(cartoes, progresso, Date.now()).length + perguntasVencidas(progresso, Date.now()).length;
  const refazer = cenariosVencidos(progresso, Date.now()).length;
  const revisar = [[vencidos, vencidos === 1 ? "cartão para revisar" : "cartões para revisar"], [refazer, refazer === 1 ? "cenário para refazer" : "cenários para refazer"]].filter(([n]) => n);
  const numeros = [["Aulas", feitas, aulas.length, "#trilhas"], ["Exercícios", exercicios, totais.exercicios, "/exercicios"], ["Cenários", cenarios, totais.cenarios, "/cenarios"], ["Plantões", plantoes, totais.plantao, "/cenarios/plantao"]] as const;
  return (
    <>
      <div className="agora">
        {proxima && (
          <Link className="proxima" data-cor={proxima.trilha.cor} href={`/aulas/${proxima.aula.id}`}>
            <small>{feitas ? "Continue em" : "Comece por aqui:"} {proxima.trilha.nome}{proxima.aula.minutos && ` · ${proxima.aula.minutos} min`}</small>
            <strong>{proxima.aula.nome}</strong>
            <Regua feitas={proxima.trilha.aulas.filter(feita).length} total={proxima.trilha.aulas.length} />
          </Link>
        )}
        <Link className="chamada" data-cor="rosa" href="/cenarios/plantao">
          <strong>Assumir um plantão</strong>
          <span>Um sistema real quebrado e só o alerta. Descubra o que houve e conserte.</span>
        </Link>
        {revisar[0] && <Link className="chamada vencidos" data-cor="ambar" href="/revisao"><strong>{revisar[0][0]}</strong> <span>{`${revisar[0][1]}${revisar[1] ? ` e ${revisar[1].join(" ")}` : ""}`}</span></Link>}
      </div>
      <ul className="numeros">
        {numeros.map(([nome, n, total, href]) => (
          <li key={nome}><Link href={href}><span>{nome}</span> <b>{n}</b>{" "}<small>{`de ${total}`}</small></Link></li>
        ))}
      </ul>
    </>
  );
}
