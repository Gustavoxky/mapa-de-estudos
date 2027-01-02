import { Marked } from "marked";
import { desenhar } from "@/modulos/aulas/diagrama";
import { createCssVariablesTheme, createHighlighter } from "shiki";

export type Secao = { id: string; nome: string };

const LINGUAGENS = ["python", "sql", "bash", "json", "yaml", "c", "dockerfile", "hcl", "markdown", "lean", "go", "typescript"];
const tema = createCssVariablesTheme({ name: "estudos", variablePrefix: "--cod-", fontStyle: false });
const realce = await createHighlighter({ themes: [tema], langs: LINGUAGENS });

const escapar = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Uma linha de HTML para cada linha de código. Sem linguagem conhecida, só protege o texto. */
export function colorir(codigo: string, linguagem: string): string[] {
  if (!LINGUAGENS.includes(linguagem)) return codigo.split("\n").map(escapar);
  const html = realce.codeToHtml(codigo, { lang: linguagem, theme: "estudos" });
  return html.slice(html.indexOf("<code>") + 6, html.lastIndexOf("</code>")).split("\n");
}
const ancora = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Converte uma aula: âncoras nas seções, código colorido e tabelas que rolam no celular. */
export function converter(texto: string, ingles = false): { html: string; secoes: Secao[] } {
  const secoes: Secao[] = [];
  const usadas = new Map<string, number>();
  const marked = new Marked({
    renderer: {
      heading(conteudo, nivel, nome) {
        if (nivel !== 3) return `<h${nivel}>${conteudo}</h${nivel}>\n`;
        const base = ancora(nome), vez = (usadas.get(base) ?? 0) + 1;
        usadas.set(base, vez);
        const id = vez === 1 ? base : `${base}-${vez}`;
        secoes.push({ id, nome });
        return `<h3 id="${id}">${conteudo}</h3>\n`;
      },
      em: (conteudo) => (ingles ? `<em lang="en">${conteudo}</em>` : `<em>${conteudo}</em>`),
      code(codigo, informacao) {
        const [linguagem, ...marcas] = (informacao ?? "").split(" ");
        if (linguagem === "mermaid") return desenhar(codigo);
        if (linguagem === "en") {
          const falas = codigo.split("\n").filter((l) => l.trim()).map((l) => {
            const [, frase = l, traducao] = /^(.*?) \{(.+)\}$/.exec(l) ?? [];
            return `<p>${escapar(frase)}</p>${traducao ? `<p class="traducao" lang="pt-BR">${escapar(traducao)}</p>` : ""}`;
          }).join("");
          return `<div class="ingles"><div lang="en">${falas}</div><div class="falar"></div></div>\n`;
        }
        // só o sandbox usa: linhas que fazem o exemplo anterior mostrar um resultado
        if (marcas.includes("saida")) return `<div class="demonstracao" hidden>${escapar(codigo)}</div>\n`;
        if (linguagem && LINGUAGENS.includes(linguagem)) {
          const html = realce.codeToHtml(codigo, { lang: linguagem, theme: "estudos" });
          const executa = (linguagem === "python" || linguagem === "sql") && !marcas.includes("trecho");
          return executa ? `${html}<div class="vivo" data-executar="${linguagem}"></div>\n` : html;
        }
        return `<pre tabindex="0"><code>${escapar(codigo)}</code></pre>\n`;
      },
      table: (cabecalho, corpo) =>
        `<div class="rolagem"><table><thead>${cabecalho}</thead><tbody>${corpo}</tbody></table></div>\n`,
    },
  });
  // "*frase* {tradução}": a tradução vem junto da frase, na tela e fora do áudio
  const html = marked.parse(texto, { async: false }) as string;
  return { html: ingles ? html.replace(/<\/em> \{([^{}]+)\}/g, '</em> <small class="traducao">$1</small>') : html, secoes };
}
