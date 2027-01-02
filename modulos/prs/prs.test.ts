import { expect, it } from "vitest";
import { encontrados } from "@/modulos/prs/comparar";
import { lerPr, prs } from "@/modulos/prs/prs";

it.each(prs.map((p) => [p.id, p] as const))("%s tem achados coerentes com a decisão, e iscas", (_, p) => {
  expect(p.achados.some((a) => a.peso === "impede")).toBe(p.decisao === "mudancas");
  expect(p.achados.length).toBeGreaterThan(0);
  expect(p.iscas.length).toBeGreaterThan(0);
  const todos = [...p.achados, ...p.iscas];
  expect(new Set(todos.map((a) => a.nome)).size).toBe(todos.length);
  expect(p.descricao).not.toContain("decisao");
  for (const a of p.achados.filter((x) => x.peso === "impede")) expect(a.html).toContain("Saída:");
});

it("pelo menos um terço deve ser aprovado, para ninguém aprender a sempre barrar", () => {
  expect(prs.filter((p) => p.decisao === "aprovar").length * 3).toBeGreaterThanOrEqual(prs.length);
});

const modelo = (diff: string, trecho = "b = 2") => `# Nome\n\naulas: engenharia-10\nminutos: 5\ndecisao: aprovar\n\nTexto.\n\n\`\`\`diff a.py\n${diff}\n\`\`\`\n\n## Achados\n\n### sugestão: Um\n> ${trecho}\n\nPor quê.\n\n## Iscas\n`;

it("numera os dois lados, protege o código e acha a linha do trecho", () => {
  const p = lerPr("x", modelo("@@ -1,2 +1,2 @@\n a = 1\n-b = 1 < 2\n+b = 2\n@@ -9 +9 @@\n c = 3"));
  expect(p.arquivos[0]!.linhas.map((l) => [l.tipo, l.antes, l.depois, !!l.pulo])).toEqual([[" ", 1, 1, false], ["-", 2, undefined, false], ["+", undefined, 2, false], [" ", 9, 9, true]]);
  expect(p.arquivos[0]!.linhas[1]!.html).not.toMatch(/ < 2/);
  expect(p.achados[0]).toMatchObject({ linha: "0:2", onde: "a.py, linha 2", peso: "sugestão", nome: "Um" });
});
it("recusa contagem errada e trecho que não existe ou se repete", () => {
  expect(() => lerPr("x", modelo("@@ -1,3 +1,2 @@\n a = 1\n+b = 2"))).toThrow(/linhas que anuncia/);
  expect(() => lerPr("x", modelo("@@ -0,0 +1 @@\n+b = 2", "zzz"))).toThrow(/0 vezes/);
  expect(() => lerPr("x", modelo("@@ -0,0 +1,2 @@\n+b = 2\n+b = 2"))).toThrow(/2 vezes/);
});
it("um comentário vale para achados do mesmo arquivo até duas linhas ao lado", () => {
  const achados = [{ nome: "a", linha: "0:10" }, { nome: "b", linha: "1:10" }];
  expect(encontrados(achados, ["0:12"])).toEqual(["a"]);
  expect(encontrados(achados, ["0:13", "1:7"])).toEqual([]);
  expect(encontrados([...achados, { nome: "c", linha: "0:12" }], ["0:11", "0:12"])).toEqual(["a", "c"]);
});
