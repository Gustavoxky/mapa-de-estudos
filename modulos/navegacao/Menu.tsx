"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { paraRevisar } from "@/modulos/progresso/progresso";
import { useProgresso } from "@/modulos/progresso/usar-progresso";

const PAGINAS = [
  ["/", "Mapa", "M4 6h4M4 12h4M4 18h4M12 6h8M12 12h8M12 18h8"],
  ["/revisao", "Revisão", "M4 8h12v12H4zM8 8V4h12v12h-4"],
  ["/plano", "Plano", "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"],
  ["/exercicios", "Exercícios", "M4 12l5 5L20 6"],
  ["/sandbox", "Sandbox", "M8 7l-5 5 5 5M16 7l5 5-5 5"],
  ["/cenarios", "Cenários", "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01"],
] as const;

/** No celular fica no rodapé da tela, ao alcance do polegar; o CSS decide. */
export function Menu({ cartoes = {} }: { cartoes?: Record<string, number[]> }) {
  const caminho = usePathname().replace(/(.)\/$/, "$1");
  const progresso = useProgresso();
  const todos = useMemo(() => Object.entries(cartoes).flatMap(([trilha, aulas]) => aulas.flatMap((n, i) => {
    const aula = { id: `${trilha}-${i + 1}` };
    return Array.from({ length: n }, (_, j) => ({ id: `${aula.id}-${j + 1}`, aula }));
  })), [cartoes]);
  const vencidos = progresso ? paraRevisar(todos, progresso, Date.now()).length : 0;
  return (
    <nav aria-label="Principal">
      {PAGINAS.map(([href, nome, desenho]) => (
        <Link key={href} href={href} aria-current={(caminho === href || (href !== "/" && caminho.startsWith(`${href}/`))) ? "page" : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={desenho} /></svg>
          {nome}
          {href === "/revisao" && vencidos > 0 && <span className="selo"><span className="oculto">, para revisar: </span>{vencidos > 99 ? "99+" : vencidos}</span>}
        </Link>
      ))}
    </nav>
  );
}
