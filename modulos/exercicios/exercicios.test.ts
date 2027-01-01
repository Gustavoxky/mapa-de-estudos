import { describe, expect, it } from "vitest";
import { montarPython, ultimaTabela } from "@/modulos/exercicios/conferir";
import { exercicios, lerExercicios } from "@/modulos/exercicios/exercicios";

describe("exercícios", () => {
  it("têm todas as partes e ids únicos", () => {
    expect(exercicios.length).toBeGreaterThan(20);
    expect(new Set(exercicios.map((e) => e.id)).size).toBe(exercicios.length);
    for (const e of exercicios) {
      expect([e.id, !!e.enunciado, !!e.inicio, !!e.solucao, !!e.testes, e.dicas.length > 0]).toEqual([e.id, true, true, true, true, true]);
      expect(e.enunciado).not.toContain("·");
      if (e.linguagem === "python") expect(e.testes.split("\n").filter((l) => l.includes(" → ")).length).toBeGreaterThan(2);
    }
  });

  it("recusa uma aula que não existe", () => {
    expect(() => lerExercicios("## [x] X\nfácil · T · nada-9\n\na\n\n```python inicio\n```\n")).toThrow("nada-9");
  });

  it("mantém o código da pessoa nas primeiras linhas, para os erros apontarem a linha certa", () => {
    const codigo = montarPython("def f():\n    return 1", "k = 1\nf() → 1");
    expect(codigo.startsWith("def f():\n    return 1\n")).toBe(true);
    expect(codigo).toContain('_conferir([["f()","1"]], globals())');
  });

  it("lê a última tabela do resultado, sem os nomes das colunas", () => {
    expect(ultimaTabela("INSERT: 1 linha\na\n-\n1\n(1 linha)\n\nx   | y\n----+---\nAna | -5\nBia | 7\n(2 linhas)\n\n")).toEqual(["Ana | -5", "Bia | 7"]);
    expect(ultimaTabela("a\n-\n(0 linhas)\n\n")).toEqual([]);
    expect(ultimaTabela("UPDATE: 1 linha\n")).toBeNull();
  });
});
