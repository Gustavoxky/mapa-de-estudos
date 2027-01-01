"use client";
import Link from "next/link";
import { cenariosVencidos } from "@/modulos/progresso/progresso";
import { useProgresso } from "@/modulos/progresso/usar-progresso";

const MOSTRAR = 3;

/** Os cenários que já é hora de refazer, do mais atrasado ao menos. Nada, quando não há. */
export function CenariosVencidos({ cenarios }: { cenarios: { id: string; nome: string; minutos: number }[] }) {
  const progresso = useProgresso();
  const vencidos = progresso ? cenariosVencidos(progresso, Date.now()).flatMap((id) => cenarios.find((c) => c.id === id) ?? []) : [];
  if (!vencidos.length) return null;
  return (
    <section className="cenarios refazer" data-cor="ambar">
      <h2>Cenários para refazer{vencidos.length > MOSTRAR && <>{" "}<small>{`${MOSTRAR} de ${vencidos.length}, os mais atrasados`}</small></>}</h2>
      <div className="lista">
        {vencidos.slice(0, MOSTRAR).map((c) => <Link key={c.id} className="item" href={`/cenarios/${c.id}`} prefetch={false}><b>{c.nome}</b>{" "}<small>{`cerca de ${c.minutos} min, agora sem ajuda`}</small></Link>)}
      </div>
    </section>
  );
}
