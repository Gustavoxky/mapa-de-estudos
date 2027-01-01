import type { Cor } from "@/lib/conteudo";

export type Documento = { id: string; nome: string; trilha: string; cor?: Cor; texto: string };
export type Indice = (Documento & { nomeSimples: string; tudo: string })[];

export const simplificar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function indexar(documentos: Documento[]): Indice {
  return documentos.map((d) => {
    const nomeSimples = simplificar(d.nome);
    return { ...d, nomeSimples, tudo: `${nomeSimples}\n${simplificar(d.texto)}` };
  });
}

export function buscar(indice: Indice, consulta: string): Indice {
  const limpa = simplificar(consulta).trim();
  if (limpa.length < 2) return [];
  const palavras = limpa.split(/\s+/);
  const noTitulo = (d: Indice[number]) => palavras.every((p) => d.nomeSimples.includes(p));
  const achados = indice.filter((d) => palavras.every((p) => d.tudo.includes(p)));
  return [...achados.filter(noTitulo), ...achados.filter((d) => !noTitulo(d))];
}

/** O primeiro lugar do texto em que uma das palavras aparece, com um pouco do que vem em volta. */
export function trecho({ texto, nomeSimples, tudo }: Indice[number], consulta: string): { antes: string; achado: string; depois: string } | null {
  const inicio = nomeSimples.length + 1; // em `tudo`, o texto vem depois do nome
  for (const palavra of simplificar(consulta).trim().split(/\s+/).filter(Boolean)) {
    const i = tudo.indexOf(palavra, inicio) - inicio;
    const achado = texto.slice(i, i + palavra.length);
    if (i < 0 || simplificar(achado) !== palavra) continue;
    const limpar = (s: string) => s.replace(/```\w*|[*`#|]/g, "").replace(/\s+/g, " ");
    return {
      antes: limpar((i > 70 ? "… " : "") + texto.slice(Math.max(0, i - 70), i).replace(i > 70 ? /^\S*\s/ : /^/, "")),
      achado,
      depois: limpar(texto.slice(i + palavra.length, i + 130).replace(i + 130 < texto.length ? /\s\S*$/ : /$/, "")) + (i + 130 < texto.length ? " …" : ""),
    };
  }
  return null;
}
