import { readFileSync } from "node:fs";
import { join } from "node:path";
import catalogo from "@/conteudo/trilhas.json";
import { converter, type Secao } from "@/modulos/aulas/markdown";

export type Cartao = { id: string; pergunta: string; resposta: string };
/** Cada grupo de trilhas tem uma cor, a mesma em todo o app. */
export type Cor = "verde" | "ciano" | "lilas" | "ambar" | "rosa";
/** Nestas trilhas, *itálico* é sempre inglês: ganha marcação de idioma e voz própria. */
export const EM_INGLES = new Set(["ingles"]);
export type Aula = { id: string; nome: string; html: string; secoes: Secao[]; texto: string; /** Tempo de leitura, a 200 palavras por minuto. */ minutos: number; cartoes: Cartao[] };
export type Trilha = { id: string; nome: string; projeto: string; /** Quantas das primeiras aulas são só revisão para quem já tem experiência. */ revisao: number; grupo: string; cor: Cor; aulas: Aula[] };

const GRUPOS: [string, Cor, string[]][] = [
  ["Engenharia, IA e segurança", "verde", ["engenharia", "arquitetura", "system-design", "solucoes", "ia", "pentest"]],
  ["Tendências", "ciano", ["futuro"]],
  ["Para ir mais fundo", "lilas", ["staff", "especialista", "fundamentos", "pesquisa"]],
  ["Matemática", "ambar", ["matematica", "matematica-ia", "problemas-abertos", "pesquisa-matematica"]],
  ["Idiomas", "rosa", ["ingles"]],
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
    return { id, nome: secao.slice(0, fim), ...converter(texto, EM_INGLES.has(trilha)), texto, minutos: Math.max(1, Math.round(texto.split(/\s+/).length / 200)), cartoes };
  });
}

function carregar(id: string, grupo: string, cor: Cor): Trilha {
  const dados = catalogo.find((t) => t.id === id);
  const markdown = readFileSync(join(process.cwd(), "conteudo", "aulas", `${id}.md`), "utf8");
  return { id, grupo, cor, nome: dados?.nome ?? id, projeto: dados?.projeto ?? "", revisao: dados?.revisao ?? 0, aulas: lerAulas(id, markdown) };
}

export const trilhas: Trilha[] = GRUPOS.flatMap(([grupo, cor, ids]) => ids.map((id) => carregar(id, grupo, cor)));

export const cartoes = trilhas.flatMap((t) =>
  t.aulas.flatMap((a) => a.cartoes.map((c) => ({ ...c, aula: { id: a.id, nome: a.nome, cor: t.cor } }))),
);
