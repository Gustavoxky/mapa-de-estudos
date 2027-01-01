import { readdirSync, readFileSync } from "node:fs";
import { parseMermaid } from "beautiful-mermaid";
import { describe, expect, it } from "vitest";
import { lerAulas } from "@/modulos/aulas/conteudo";
import { desenhar } from "@/modulos/aulas/diagrama";
import { roteiro } from "@/modulos/aulas/narracao";

const fontes = readdirSync("conteudo/aulas").filter((f) => f.endsWith(".md")).flatMap((f) =>
  [...readFileSync(`conteudo/aulas/${f}`, "utf8").matchAll(/^```mermaid\n([\s\S]*?)\n```$/gm)].map((m) => m[1]!));
const fluxos = fontes.filter((f) => /\nflowchart /.test(f)).map((f) => [f.split("\n")[0]!, f] as const);

describe("desenhar", () => {
  const html = desenhar('%% A "chama" B\nflowchart TD\n  A[Loja] -->|pede| B[(Banco)]');

  it("usa a legenda também para o leitor de tela", () => {
    expect(html).toContain('role="img" aria-label="A &quot;chama&quot; B"');
    expect(html).toContain("<figcaption>A &quot;chama&quot; B</figcaption>");
  });
  it("não traz estilos globais nem busca nada de fora", () => expect(html).not.toMatch(/<style|@import|https?:\/\/(?!www\.w3\.org)/));
  it("recusa diagrama sem legenda", () => expect(() => desenhar("flowchart TD\n  A --> B")).toThrow(/sem legenda/));
  it("é lido em voz alta pela legenda", () => {
    const [aula] = lerAulas("t", "## A\n\n```mermaid\n%% Um chama o outro.\nflowchart TD\n  A --> B\n```\n");
    expect(roteiro(aula!, "T", 1).map((t) => t.texto)).toContain("No diagrama: Um chama o outro.");
  });
});

describe("diagramas das aulas", () => {
  it("todos desenham", () => {
    expect(fontes.length).toBeGreaterThan(60);
    for (const f of fontes) expect(desenhar(f)).toContain("<svg");
  });

  // A biblioteca ignora calada o que não entende.
  it.each(fluxos)("%s: nenhuma seta se perde e toda caixa tem nome", (_, fonte) => {
    const g = parseMermaid(fonte.replace(/^%%.*\n/, ""));
    expect(g.edges.length).toBe(fonte.split("\n").filter((l) => /--|-\.|==/.test(l) && !l.startsWith("%%")).length);
    expect([...g.nodes.values()].filter((n) => n.label === n.id && !fonte.includes(`subgraph ${n.id}[`)).map((n) => n.id)).toEqual([]);
  });

  it.each(fluxos)("%s: o fluxo desce, sem ciclo no desenho", (_, fonte) => {
    const { edges } = parseMermaid(fonte.replace(/^%%.*\n/, ""));
    if (/%% À esquerda, três módulos em ciclo/.test(fonte)) return; // o ciclo é o assunto
    const visitar = (n: string, caminho: string[]): string[] | undefined => caminho.includes(n) ? [...caminho, n]
      : edges.filter((e) => e.source === n).map((e) => visitar(e.target, [...caminho, n])).find(Boolean);
    expect(edges.map((e) => visitar(e.source, [])).find(Boolean)).toBeUndefined();
  });
});
