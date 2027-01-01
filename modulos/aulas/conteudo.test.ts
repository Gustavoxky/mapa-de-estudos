import { describe, expect, it } from "vitest";
import { cartoes, lerAulas, trilhas } from "@/modulos/aulas/conteudo";

const exemplo = `# Trilha

## Primeira aula

Texto com **negrito**.

| A | B |
|---|---|
| 1 | 2 |

### Cartões

**P:** Pergunta um?
**R:** Resposta um.

**P:** Pergunta dois?
**R:** Resposta dois.

## Segunda aula

Sem cartões, com \`código\`.
`;

describe("lerAulas", () => {
  const aulas = lerAulas("teste", exemplo);

  it("cria uma aula por título, com id pela posição", () => {
    expect(aulas.map((a) => [a.id, a.nome])).toEqual([
      ["teste-1", "Primeira aula"],
      ["teste-2", "Segunda aula"],
    ]);
  });

  it("converte o corpo em HTML e deixa os cartões fora dele", () => {
    expect(aulas[0]!.html).toContain("<strong>negrito</strong>");
    expect(aulas[0]!.html).not.toContain("Pergunta um");
    expect(aulas[1]!.html).toContain("<code>código</code>");
  });

  it("envolve tabelas para rolarem no celular", () => {
    expect(aulas[0]!.html).toMatch(/<div class="rolagem"><table>[\s\S]*<\/table>\s*<\/div>/);
  });

  it("lista as seções da aula, com âncoras únicas e sem os cartões", () => {
    const [a] = lerAulas("t", "## A\n\n### O que é `x`?\n\n### Exceções\n\n### Exceções\n\n### Cartões\n\n**P:** a\n**R:** b\n");
    expect(a!.secoes).toEqual([
      { id: "o-que-e-x", nome: "O que é x?" },
      { id: "excecoes", nome: "Exceções" },
      { id: "excecoes-2", nome: "Exceções" },
    ]);
    for (const s of a!.secoes) expect(a!.html).toContain(`<h3 id="${s.id}">`);
  });

  it("colore o código no build, sem perder nem interpretar o conteúdo", () => {
    const [a] = lerAulas("t", '## A\n\n```python\nif a < 1:\n    return "<b>"\n```\n\n```\n<i> puro\n```\n');
    expect(a!.html).toMatch(/<span style="color:var\(--cod-/);
    const texto = a!.html.replace(/<[^>]+>/g, "").replace(/&#x3C;|&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
    expect(texto).toContain('if a < 1:\n    return "<b>"');
    expect(texto).toContain("<i> puro");
    expect(a!.html).not.toContain("<b>");
  });

  it("extrai os cartões com id estável", () => {
    expect(aulas[0]!.cartoes).toEqual([
      { id: "teste-1-1", pergunta: "Pergunta um?", resposta: "Resposta um." },
      { id: "teste-1-2", pergunta: "Pergunta dois?", resposta: "Resposta dois." },
    ]);
    expect(aulas[1]!.cartoes).toEqual([]);
  });

  it("não confunde ## dentro de um bloco de código com uma nova aula", () => {
    const [aula, ...resto] = lerAulas("t", "## Uma\n\n```bash\n## comentário\n```\n\nfim\n");
    expect(resto).toEqual([]);
    expect(aula!.html).toContain("## comentário");
  });
});

describe("conteúdo real", () => {
  const aulas = trilhas.flatMap((t) => t.aulas);

  it("segue a ordem do mapa, com os grupos juntos", () => {
    expect(trilhas.map((t) => t.id)).toEqual([
      "engenharia", "arquitetura", "system-design", "solucoes", "ia", "pentest",
      "futuro", "staff", "especialista", "fundamentos", "pesquisa",
      "matematica", "matematica-ia", "problemas-abertos", "pesquisa-matematica", "ingles",
    ]);
    const grupos = trilhas.map((t) => t.grupo);
    expect(grupos.filter((g, i) => g !== grupos[i - 1])).toEqual([
      "Engenharia, IA e segurança", "Tendências", "Para ir mais fundo", "Matemática", "Idiomas",
    ]);
  });

  it("dá a mesma cor às trilhas do mesmo grupo", () => {
    const cores = new Map(trilhas.map((t) => [t.grupo, t.cor]));
    expect([...cores.values()]).toEqual(["verde", "ciano", "lilas", "ambar", "rosa"]);
    expect(trilhas.every((t) => cores.get(t.grupo) === t.cor)).toBe(true);
    expect(cartoes[0]!.aula.cor).toBe("verde");
  });

  it("tem aulas em todas as trilhas e ids únicos", () => {
    expect(trilhas.every((t) => t.aulas.length > 0)).toBe(true);
    expect(new Set(aulas.map((a) => a.id)).size).toBe(aulas.length);
    expect(new Set(cartoes.map((c) => c.id)).size).toBe(cartoes.length);
  });

  it("marca como revisão só parte das aulas, e as avançadas não", () => {
    const t = trilhas.find((t) => t.id === "engenharia")!;
    expect([t.revisao, t.aulas.length]).toEqual([5, 19]);
    const s = trilhas.find((t) => t.id === "solucoes")!;
    expect([s.revisao, s.aulas.length]).toEqual([4, 17]);
    const ia = trilhas.find((t) => t.id === "ia")!;
    expect([ia.revisao, ia.aulas.length]).toEqual([3, 18]);
    const arq = trilhas.find((t) => t.id === "arquitetura")!;
    expect([arq.revisao, arq.aulas.length]).toEqual([3, 18]);
    const sd = trilhas.find((t) => t.id === "system-design")!;
    expect([sd.revisao, sd.aulas.length]).toEqual([3, 18]);
    expect(trilhas.find((t) => t.id === "staff")!.aulas.length).toBe(15);
    expect(trilhas.find((t) => t.id === "futuro")!.aulas.length).toBe(20);
    expect(trilhas.find((t) => t.id === "pesquisa")!.aulas.length).toBe(17);
    expect(trilhas.find((t) => t.id === "especialista")!.aulas.length).toBe(15);
    expect(trilhas.find((t) => t.id === "fundamentos")!.aulas.length).toBe(19);
    expect(trilhas.find((t) => t.id === "matematica-ia")!.aulas.length).toBe(14);
    expect(trilhas.find((t) => t.id === "matematica")!.aulas.length).toBe(14);
    expect(trilhas.find((t) => t.id === "pesquisa-matematica")!.aulas.length).toBe(18);
    expect(trilhas.find((t) => t.id === "problemas-abertos")!.aulas.length).toBe(16);
    expect(trilhas.find((t) => t.id === "ingles")!.aulas.length).toBe(20);
    expect(trilhas.every((t) => t.revisao < t.aulas.length)).toBe(true);
  });

  it("tem cartões em toda aula, menos nos laboratórios", () => {
    const sem = trilhas.filter((t) => t.id !== "especialista").flatMap((t) => t.aulas).filter((a) => !a.cartoes.length);
    expect(sem.map((a) => a.id)).toEqual([]);
  });

  it("não tem links para fora", () => {
    expect(aulas.filter((a) => /<a [^>]*href="https?:/.test(a.html)).map((a) => a.id)).toEqual([]);
  });

  it("liga cada cartão à sua aula", () => {
    expect(cartoes.every((c) => c.id.startsWith(c.aula.id + "-"))).toBe(true);
  });
});
