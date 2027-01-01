"use client";
import Link from "next/link";
import { comAjudas, duracao, useFeitosAntes } from "@/modulos/cenarios/feitas";
import type { Cor } from "@/modulos/aulas/conteudo";
import { Regua } from "@/modulos/progresso/Regua";
import { cenarioFeito } from "@/modulos/progresso/progresso";
import { useProgresso } from "@/modulos/progresso/usar-progresso";

export type ItemCenario = { id: string; nome: string; resumo: string; minutos: number; etapas: number };

export function ListaCenarios({ titulo, contar = false, cor, cenarios }: { titulo: string; contar?: boolean; cor?: Cor; cenarios: ItemCenario[] }) {
  const progresso = useProgresso();
  useFeitosAntes(cenarios);
  const feito = (id: string) => !!progresso && cenarioFeito(progresso, id);
  return (
    <section className="cenarios" data-cor={cor}>
      <h2>{titulo}{contar && <>{" "}<small>{`${cenarios.filter((c) => feito(c.id)).length} de ${cenarios.length}`}</small></>}</h2>
      <div className="lista">
        {cenarios.map((c) => {
          const { n = 0, s } = progresso?.cen?.[c.id] ?? {};
          return (
            <Link key={c.id} className="item" href={`/cenarios/${c.id}`} prefetch={false}>
              <b>{c.nome}</b>{" "}
              <small>{`${c.etapas} etapas · cerca de ${c.minutos} min`}{feito(c.id) ? <span className="pronto">{` · ✓ concluído${s ? ` ${comAjudas(s.ajudas)} em ${duracao(s.seg)}` : ""}`}</span> : n > 0 && ` · ${n} de ${c.etapas} feitas`}</small>
              <p>{c.resumo}</p>
              <Regua feitas={feito(c.id) ? c.etapas : n} total={c.etapas} />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
