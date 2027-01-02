"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { cenariosVencidos, paraRevisar, perguntasVencidas } from "@/modulos/progresso/progresso";
import { useProgresso } from "@/modulos/progresso/usar-progresso";

/** Os que têm `extra` ficam em "Mais" nas telas estreitas. */
const GRUPOS: { nome: string; paginas: { href: string; nome: string; desenho: string; extra?: boolean }[] }[] = [
  { nome: "Estudar", paginas: [
    { href: "/", nome: "Início", desenho: "M4 11l8-7 8 7v9h-5v-6H9v6H4z" },
    { href: "/revisao", nome: "Revisão", desenho: "M4 8h12v12H4zM8 8V4h12v12h-4" },
    { href: "/plano", nome: "Plano", desenho: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", extra: true },
  ] },
  { nome: "Praticar", paginas: [
    { href: "/exercicios", nome: "Exercícios", desenho: "M4 12l5 5L20 6" },
    { href: "/prs", nome: "Revisar PRs", desenho: "M6 9v12M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 15V9a3 3 0 0 0-3-3h-3", extra: true },
    { href: "/cenarios", nome: "Cenários", desenho: "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01" },
    { href: "/cenarios/plantao", nome: "Plantão", desenho: "M6 17V11a6 6 0 0 1 12 0v6M4 17h16M10 20h4", extra: true },
    { href: "/sandbox", nome: "Sandbox", desenho: "M8 7l-5 5 5 5M16 7l5 5-5 5", extra: true },
  ] },
];
const HREFS = GRUPOS.flatMap((g) => g.paginas.map((p) => p.href));

/** O item do menu de cada endereço: o mais específico. Aulas e trilhas ficam no início. */
export function itemDoMenu(caminho: string) {
  if (/^\/(aulas|trilhas)\//.test(caminho)) return "/";
  return HREFS.filter((h) => caminho === h || (h !== "/" && caminho.startsWith(`${h}/`))).sort((a, b) => b.length - a.length)[0];
}

export function Menu({ cartoes = {} }: { cartoes?: Record<string, number[]> }) {
  const caminho = usePathname().replace(/(.)\/$/, "$1"), atual = itemDoMenu(caminho);
  const [aberto, setAberto] = useState(false);
  useEffect(() => setAberto(false), [caminho]);
  const progresso = useProgresso();
  const todos = useMemo(() => Object.entries(cartoes).flatMap(([trilha, aulas]) => aulas.flatMap((n, i) => {
    const aula = { id: `${trilha}-${i + 1}` };
    return Array.from({ length: n }, (_, j) => ({ id: `${aula.id}-${j + 1}`, aula }));
  })), [cartoes]);
  const vencidos = progresso ? paraRevisar(todos, progresso, Date.now()).length + cenariosVencidos(progresso, Date.now()).length + perguntasVencidas(progresso, Date.now()).length : 0;
  const noMais = GRUPOS.some((g) => g.paginas.some((p) => p.extra && p.href === atual));
  return (
    <nav aria-label="Principal" data-aberto={aberto || undefined}>
      {GRUPOS.map((g) => (
        <div key={g.nome}>
          <p>{g.nome}</p>
          {g.paginas.map(({ href, nome, desenho, extra }) => (
            <Link key={href} href={href} className={extra ? "extra" : undefined} aria-current={atual === href ? (caminho === href ? "page" : "true") : undefined}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={desenho} /></svg>
              {nome}
              {href === "/revisao" && vencidos > 0 && <span className="selo"><span className="oculto">, para revisar: </span>{vencidos > 99 ? "99+" : vencidos}</span>}
            </Link>
          ))}
        </div>
      ))}
      <button type="button" className={noMais ? "mais aqui-perto" : "mais"} aria-expanded={aberto} onClick={() => setAberto(!aberto)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg>
        Mais
      </button>
    </nav>
  );
}
