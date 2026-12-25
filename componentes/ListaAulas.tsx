"use client";
import Link from "next/link";
import { aulaFeita } from "@/lib/progresso";
import { useProgresso } from "@/lib/usar-progresso";

export type ItemAula = { id: string; nome: string };

export function ListaAulas({ aulas }: { aulas: ItemAula[] }) {
  const progresso = useProgresso();
  return aulas.map((a) => (
    <Link key={a.id} className="folha" href={`/aulas/${a.id}`} prefetch={false}>
      {a.nome}
      {progresso && aulaFeita(progresso, a.id) && <span className="ok"> concluída</span>}
    </Link>
  ));
}
