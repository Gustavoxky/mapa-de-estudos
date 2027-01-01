"use client";
import Link from "next/link";
import { useFeitosAntes } from "@/modulos/cenarios/feitas";
import { cenarioFeito } from "@/modulos/progresso/progresso";
import { useProgresso } from "@/modulos/progresso/usar-progresso";

export type ItemCenario = { id: string; nome: string; resumo: string; minutos: number; etapas: number };

export function ListaCenarios({ titulo, contar = false, cenarios }: { titulo: string; contar?: boolean; cenarios: ItemCenario[] }) {
  const progresso = useProgresso();
  useFeitosAntes(cenarios);
  const feito = (id: string) => !!progresso && cenarioFeito(progresso, id);
  return (
    <section className="cenarios">
      <h2>{titulo}{contar && <>{" "}<small>{`${cenarios.filter((c) => feito(c.id)).length} de ${cenarios.length}`}</small></>}</h2>
      <div className="lista">
        {cenarios.map((c) => {
          const n = progresso?.cen?.[c.id]?.n ?? 0;
          return (
            <Link key={c.id} className="item" href={`/cenarios/${c.id}`} prefetch={false}>
              <b>{c.nome}</b>{" "}
              <small>{`${c.etapas} etapas · cerca de ${c.minutos} min`}{feito(c.id) ? <span className="pronto"> · ✓ concluído</span> : n > 0 && ` · ${n} de ${c.etapas} feitas`}</small>
              <p>{c.resumo}</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
