"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGINAS = [["/", "Mapa"], ["/revisao", "Revisão"], ["/plano", "Plano"]] as const;

export function Menu() {
  const caminho = usePathname();
  return (
    <nav>
      {PAGINAS.map(([href, nome]) => (
        <Link key={href} href={href} aria-current={caminho === href ? "page" : undefined}>{nome}</Link>
      ))}
    </nav>
  );
}
