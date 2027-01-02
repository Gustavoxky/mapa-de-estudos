"use client";
import Link from "next/link";
import { useProgresso } from "@/modulos/progresso/usar-progresso";

export type ItemPr = { id: string; nome: string; minutos: number; linhas: number };

export function ListaPrs({ prs }: { prs: ItemPr[] }) {
  const progresso = useProgresso();
  return (
    <div className="lista">
      {prs.map((p) => {
        const feito = progresso?.prs?.[p.id];
        return (
          <Link key={p.id} className="item" href={`/prs/${p.id}`} prefetch={false}>
            <b>{p.nome}</b>{" "}
            <small>{`${p.linhas} linhas mudadas, cerca de ${p.minutos} min`}{feito?.v ? `; revisado, ${feito.achou.length} de ${feito.de} achados` : feito ? "; revisão começada" : ""}</small>
          </Link>
        );
      })}
    </div>
  );
}
