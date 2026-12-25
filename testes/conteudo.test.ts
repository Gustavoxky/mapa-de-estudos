import { describe, expect, it } from "vitest";
import { cartoes, lerAulas, trilhas } from "@/lib/conteudo";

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
    expect(aulas[0]!.html).toMatch(/<div class="scroll"><table>[\s\S]*<\/table>\s*<\/div>/);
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
    ]);
    const grupos = trilhas.map((t) => t.grupo);
    expect(grupos.filter((g, i) => g !== grupos[i - 1])).toEqual([
      "Temas que você pediu", "Temas novos que sugiro", "Para ir mais fundo",
    ]);
  });

  it("tem aulas em todas as trilhas e ids únicos", () => {
    expect(trilhas.every((t) => t.aulas.length > 0)).toBe(true);
    expect(new Set(aulas.map((a) => a.id)).size).toBe(aulas.length);
    expect(new Set(cartoes.map((c) => c.id)).size).toBe(cartoes.length);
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
