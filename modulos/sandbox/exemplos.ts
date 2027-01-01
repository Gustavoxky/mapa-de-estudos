import { trilhas } from "@/modulos/aulas/conteudo";
import type { Linguagem } from "@/modulos/sandbox/motor";

export type Exemplo = { id: string; linguagem: Linguagem; nome: string; secao: string; trilha: string; aula: { id: string; nome: string }; codigo: string };

/** Todo exemplo das aulas que roda sozinho. "```python trecho" marca o que é só para ler,
 *  e "```python saida" traz as linhas que fazem o exemplo anterior mostrar um resultado. */
export const exemplos: Exemplo[] = trilhas.flatMap((t) => t.aulas.flatMap((a) => {
  let secao = a.nome;
  const vezes = new Map<string, number>();
  const achados: Exemplo[] = [];
  for (const [i, m] of [...a.texto.matchAll(/^### (.+)$|^```(\S*)([^\n]*)\n([\s\S]*?)^```$/gm)].entries()) {
    if (m[1]) { secao = m[1].replace(/[`*]/g, ""); continue; }
    if (m[3]!.trim() === "saida") { achados.at(-1)!.codigo += `\n\n${m[4]!.trimEnd()}`; continue; }
    if ((m[2] !== "python" && m[2] !== "sql") || m[3]!.trim()) continue;
    const vez = (vezes.get(secao) ?? 0) + 1;
    vezes.set(secao, vez);
    achados.push({
      id: `${a.id}-${i}`, linguagem: m[2] as Linguagem, trilha: t.nome, aula: { id: a.id, nome: a.nome },
      nome: `${a.nome}: ${secao}${vez > 1 ? ` (${vez})` : ""}`, secao: `${secao === a.nome ? "Abertura" : secao}${vez > 1 ? ` (${vez})` : ""}`, codigo: m[4]!.trimEnd(),
    });
  }
  return achados;
}));
