import type { Achado } from "@/modulos/prs/prs";

const PERTO = 2;
/** Cada comentário vale para um achado só: o mais próximo, no mesmo arquivo e até duas linhas ao lado. */
export function encontrados(achados: Pick<Achado, "nome" | "linha">[], comentadas: string[]): string[] {
  const partes = (id: string) => id.split(":").map(Number) as [number, number];
  const nomes = comentadas.map((c) => {
    const [f, l] = partes(c);
    return achados.map((a) => { const [g, m] = partes(a.linha); return { nome: a.nome, longe: f === g ? Math.abs(l - m) : Infinity }; })
      .filter((a) => a.longe <= PERTO).sort((a, b) => a.longe - b.longe)[0]?.nome;
  });
  return achados.map((a) => a.nome).filter((nome) => nomes.includes(nome));
}
