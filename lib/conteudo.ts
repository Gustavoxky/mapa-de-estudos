import { readFileSync } from "node:fs";
import { join } from "node:path";
import { marked } from "marked";
import catalogo from "@/conteudo/trilhas.json";

export type Cartao = { id: string; pergunta: string; resposta: string };
export type Aula = { id: string; nome: string; html: string; texto: string; cartoes: Cartao[] };
export type Trilha = { id: string; nome: string; projeto: string; grupo: string; aulas: Aula[] };

const GRUPOS: [string, string[]][] = [
  ["Temas que você pediu", ["engenharia", "arquitetura", "system-design", "solucoes", "ia", "pentest"]],
  ["Temas novos que sugiro", ["futuro"]],
  ["Para ir mais fundo", ["staff", "especialista", "fundamentos", "pesquisa"]],
];

/** Divide nos títulos "## ", ignorando os que estão dentro de blocos de código. */
function secoes(markdown: string): string[] {
  const partes: string[] = [];
  let emCodigo = false;
  for (const linha of markdown.split("\n")) {
    if (linha.startsWith("```")) emCodigo = !emCodigo;
    if (!emCodigo && linha.startsWith("## ")) partes.push(linha.slice(3));
    else if (partes.length) partes[partes.length - 1] += "\n" + linha;
  }
  return partes;
}

/** O id depende da posição: aulas novas entram no fim do arquivo, para não trocar o progresso salvo. */
export function lerAulas(trilha: string, markdown: string): Aula[] {
  return secoes(markdown).map((secao, i) => {
    const id = `${trilha}-${i + 1}`;
    const fim = secao.indexOf("\n");
    const [texto = "", bloco = ""] = secao.slice(fim + 1).split(/^### Cartões$/m);
    const cartoes = [...bloco.matchAll(/\*\*P:\*\* (.+)\n\*\*R:\*\* (.+)/g)].map((m, j) => ({
      id: `${id}-${j + 1}`,
      pergunta: m[1]!,
      resposta: m[2]!,
    }));
    const html = (marked.parse(texto, { async: false }) as string)
      .replaceAll("<table>", '<div class="scroll"><table>')
      .replaceAll("</table>", "</table></div>");
    return { id, nome: secao.slice(0, fim), html, texto, cartoes };
  });
}

function carregar(id: string, grupo: string): Trilha {
  const dados = catalogo.find((t) => t.id === id);
  const markdown = readFileSync(join(process.cwd(), "conteudo", `${id}.md`), "utf8");
  return { id, grupo, nome: dados?.nome ?? id, projeto: dados?.projeto ?? "", aulas: lerAulas(id, markdown) };
}

export const trilhas: Trilha[] = GRUPOS.flatMap(([grupo, ids]) => ids.map((id) => carregar(id, grupo)));

export const cartoes = trilhas.flatMap((t) =>
  t.aulas.flatMap((a) => a.cartoes.map((c) => ({ ...c, aula: { id: a.id, nome: a.nome } }))),
);
