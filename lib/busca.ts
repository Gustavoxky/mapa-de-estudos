export type Documento = { id: string; nome: string; trilha: string; texto: string };
export type Indice = (Documento & { nomeSimples: string; tudo: string })[];

const simplificar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function indexar(documentos: Documento[]): Indice {
  return documentos.map((d) => {
    const nomeSimples = simplificar(d.nome);
    return { ...d, nomeSimples, tudo: `${nomeSimples}\n${simplificar(d.texto)}` };
  });
}

export function buscar(indice: Indice, consulta: string): Documento[] {
  const limpa = simplificar(consulta).trim();
  if (limpa.length < 2) return [];
  const palavras = limpa.split(/\s+/);
  const noTitulo = (d: Indice[number]) => palavras.every((p) => d.nomeSimples.includes(p));
  const achados = indice.filter((d) => palavras.every((p) => d.tudo.includes(p)));
  return [...achados.filter(noTitulo), ...achados.filter((d) => !noTitulo(d))];
}
