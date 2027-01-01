import { readFileSync } from "node:fs";
import { join } from "node:path";
import { trilhas, type Cor } from "@/modulos/aulas/conteudo";
import { converter } from "@/modulos/aulas/markdown";
import type { Linguagem } from "@/modulos/sandbox/motor";

export type Nivel = "fácil" | "médio" | "difícil";
export type Exercicio = {
  id: string; nome: string; nivel: Nivel; tema: string; linguagem: Linguagem; aula: { id: string; nome: string }; cor: Cor;
  enunciado: string; inicio: string; solucao: string; testes: string; verificar: string; dicas: string[];
};

/** "## [id] Nome", "nível · tema · aula", o enunciado, os blocos inicio/solucao/testes/verificar e as dicas em lista. */
export function lerExercicios(markdown: string): Exercicio[] {
  return markdown.split(/^## (?=\[)/m).slice(1).map((parte) => {
    const [, id, nome, nivel, tema, aulaId] = /^\[([a-z0-9-]+)\] (.+)\n(fácil|médio|difícil) · (.+) · (\S+)\n/.exec(parte) ?? [];
    if (!id) throw new Error(`exercício mal escrito: ${parte.slice(0, 80)}`);
    const trilha = trilhas.find((t) => t.aulas.some((a) => a.id === aulaId));
    const aula = trilha?.aulas.find((a) => a.id === aulaId);
    if (!trilha || !aula) throw new Error(`${id}: a aula ${aulaId} não existe`);
    const primeiro = parte.search(/^```(python|sql) /m), depois = parte.lastIndexOf("\n```\n") + 5;
    const linguagem = /^```(python|sql) /m.exec(parte)![1] as Linguagem;
    const bloco = (tipo: string) => new RegExp(`^\`\`\`${linguagem} ${tipo}\\n([\\s\\S]*?)\\n\`\`\`$`, "m").exec(parte)?.[1] ?? "";
    return {
      id, nome: nome!, nivel: nivel as Nivel, tema: tema!, linguagem, aula: { id: aula.id, nome: aula.nome }, cor: trilha.cor,
      enunciado: converter(parte.slice(0, primeiro).split("\n").slice(2).join("\n")).html,
      inicio: bloco("inicio"), solucao: bloco("solucao"), testes: bloco("testes"), verificar: bloco("verificar"),
      dicas: [...parte.slice(depois).matchAll(/^- (.+)$/gm)].map((m) => converter(m[1]!).html),
    };
  });
}

export const exercicios = lerExercicios(readFileSync(join(process.cwd(), "conteudo", "exercicios.md"), "utf8"));
