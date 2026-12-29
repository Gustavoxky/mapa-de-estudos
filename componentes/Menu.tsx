"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGINAS = [["/", "Mapa"], ["/revisao", "Revisão"], ["/plano", "Plano"], ["/sandbox", "Sandbox"]] as const;

export function Menu() {
  const caminho = usePathname().replace(/(.)\/$/, "$1");
  return (
    <nav>
      {PAGINAS.map(([href, nome]) => (
        <Link key={href} href={href} aria-current={caminho === href ? "page" : undefined}>{nome}</Link>
      ))}
    </nav>
  );
}
