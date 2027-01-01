"use client";
import Link from "next/link";
import type { ItemAula } from "@/modulos/navegacao/ListaAulas";
import { Regua } from "@/modulos/progresso/Regua";
import { aulaFeita, proximaAula, vazio } from "@/modulos/progresso/progresso";
import { useProgresso } from "@/modulos/progresso/usar-progresso";

/** Quanto falta na trilha e o atalho para a próxima aula dela. */
export function AndamentoTrilha({ aulas }: { aulas: ItemAula[] }) {
  const progresso = useProgresso() ?? vazio;
  const faltam = aulas.filter((a) => !aulaFeita(progresso, a.id)), feitas = aulas.length - faltam.length;
  const minutos = faltam.reduce((n, a) => n + (a.minutos ?? 0), 0);
  const tempo = minutos < 60 ? `${minutos} min` : `${Math.round(minutos / 60)} h`;
  const proxima = proximaAula([{ aulas }], progresso)?.aula;
  return (
    <div className="andamento">
      <p>{`${feitas} de ${aulas.length} aulas concluídas`}{faltam.length > 0 && ` · cerca de ${tempo} de leitura pela frente`}</p>
      <Regua feitas={feitas} total={aulas.length} />
      {proxima && <Link className="botao" href={`/aulas/${proxima.id}`}>{`${feitas ? "Continuar" : "Começar"}: ${proxima.nome}`}</Link>}
    </div>
  );
}
