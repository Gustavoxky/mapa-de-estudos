import { describe, expect, it } from "vitest";
import { lerAulas, trilhas, EM_INGLES } from "@/modulos/aulas/conteudo";
import { falar, roteiro } from "@/modulos/aulas/narracao";

describe("falar", () => {
  it.each([
    ["A **IA** na CI", "A i á na cê i"],
    ["use `criado_em`", "use criado em"],
    ["custa R$ 1.500 por mês", "custa 1.500 reais por mês"],
    ["R$ 33,34 e R$ 100,00", "33 reais e 34 centavos e 100 reais"],
    ["`LEFT JOIN` com `GROUP BY`", "léft djóin com grúp by"],
    ["a 4 Mb/s, em CI/CD", "a 4 megabits por segundo, em cê i cê dê"],
    ["o topo (e só ele) muda", "o topo, e só ele, muda"],
    ["custa R$ 2 milhões", "custa 2 milhões de reais"],
    ["até `10¹⁸` e `x²`", "até 10 elevado a 18 e xis ao quadrado"],
    ["`θ > 0`", "teta maior que 0"],
    ["`WHERE nome LIKE '%silva'`", "o trecho na tela"],
    ["chance de `1/n`", "chance de 1 sobre n"],
    ["há `52!` ordens, e `k! ≥ 1`", "há 52 fatorial ordens, e cá fatorial maior ou igual a 1"],
    ["cresce como `C^0,73`", "cresce como C elevado a 0,73"],
    ["um cache", "um quéchi"],
  ])("%s", (escrito, falado) => expect(falar(escrito)).toBe(falado));
});

describe("roteiro", () => {
  const [aula] = lerAulas("t", `## Testes

Abertura.

### Tamanhos

| Tipo | Alcance | Quantidade |
|---|---|---|
| Pequeno | Uma regra | A maioria |

\`\`\`python
print("segredo")
\`\`\`

1. Um passo.

### Pratique

E agora?

<details><summary>Resposta comentada</summary>

Assim.

</details>

### Cartões

**P:** a
**R:** b
`);
  const r = roteiro(aula!, "Engenharia", 2);
  const tudo = r.map((t) => t.texto).join(" ");

  it("abre com trilha, número e nome, e segue a ordem do texto", () => {
    expect(tudo).toBe("Engenharia. Aula 2. Testes. Abertura. Tamanhos. Pequeno: Alcance, Uma regra; Quantidade, A maioria. " +
      "O exemplo em Python está na tela. Primeiro: Um passo. Pratique. E agora? Se quiser, pause aqui e pense na sua resposta. " +
      "Resposta comentada. Assim. Fim da aula.");
  });

  it("marca os capítulos com as âncoras da página", () => {
    expect(r.filter((t) => t.secao).map((t) => t.secao)).toEqual(aula!.secoes.map((s) => s.id));
  });

  it("dá tempo para pensar antes da resposta", () => {
    expect(r.find((t) => t.texto === "Resposta comentada.")!.pausa).toBeGreaterThanOrEqual(3);
  });
});

it("nenhuma aula real manda símbolos ou marcação para a voz", () => {
  const sujos = trilhas.flatMap((t) => t.aulas.flatMap((a, i) => roteiro(a, t.nome, i + 1, EM_INGLES.has(t.id))))
    .filter((t) => /[`*|<>_{}[\]\\=×→−√²ᵀ₀-₉⁰-⁹Σ∇]/.test(t.texto)).map((t) => t.texto);
  expect(sujos).toEqual([]);
});

it("fala em inglês o que está em inglês, e só isso", () => {
  const [aula] = lerAulas("ingles", "## A\n\nDiga *It depends on X* {Depende de X}, e não **outra** coisa.\n\n```en\nHi Sam! {Oi, Sam!}\n\nThanks\n```\n\n| *cache* | igual a *cash* |\n|---|---|\n| *must* | dever |\n\n| Evite | Prefira |\n|---|---|\n| *I am agree* | *I agree* |\n");
  expect(aula!.html).toContain('<em lang="en">It depends on X</em> <small class="traducao">Depende de X</small>,');
  expect(aula!.html).toContain('<div lang="en"><p>Hi Sam!</p><p class="traducao" lang="pt-BR">Oi, Sam!</p><p>Thanks</p></div>');
  const falas = roteiro(aula!, "Inglês", 1, true).slice(2, -1);
  expect(falas.map((t) => [t.idioma ?? "pt", t.texto])).toEqual([
    ["pt", "Diga"], ["en", "It depends on X"], ["pt", "e não outra coisa."], ["en", "Hi Sam!"], ["en", "Thanks"], ["en", "must"], ["pt", "dever."],
    ["pt", "Evite:"], ["en", "I am agree"], ["pt", "Prefira:"], ["en", "I agree"],
  ]);
});

it("toda frase em inglês dos blocos tem tradução, menos o exercício de leitura", () => {
  const sem = trilhas.filter((t) => EM_INGLES.has(t.id)).flatMap((t) => t.aulas).flatMap((a) =>
    [...a.html.matchAll(/<div lang="en">([\s\S]*?)<\/div>/g)].flatMap((b) => [...b[1]!.matchAll(/<p>([^<]*)<\/p>(?!<p class="traducao")/g)].map((m) => `${a.id}: ${m[1]}`)));
  expect(sem).toHaveLength(3);
  expect(sem.every((l) => l.startsWith("ingles-2:"))).toBe(true);
  expect(trilhas.flatMap((t) => t.aulas).filter((a) => a.id.startsWith("ingles-") && /[{}]/.test(a.html)).map((a) => a.id)).toEqual([]);
});
