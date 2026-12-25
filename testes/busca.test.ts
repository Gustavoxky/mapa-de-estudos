import { describe, expect, it } from "vitest";
import { buscar, indexar } from "@/lib/busca";

const indice = indexar([
  { id: "a-1", nome: "Filas", trilha: "A", texto: "Processar com idempotência." },
  { id: "a-2", nome: "Idempotência", trilha: "A", texto: "Repetir sem duplicar." },
  { id: "a-3", nome: "Índices", trilha: "B", texto: "Árvore B, com C++." },
]);
const ids = (q: string) => buscar(indice, q).map((r) => r.id);

describe("buscar", () => {
  it("ignora acentos e maiúsculas", () => {
    expect(ids("INDICES")).toEqual(["a-3"]);
    expect(ids("árvore")).toEqual(["a-3"]);
  });
  it("põe primeiro as aulas com o termo no título", () => {
    expect(ids("idempotencia")).toEqual(["a-2", "a-1"]);
  });
  it("exige todas as palavras, em qualquer ordem", () => {
    expect(ids("duplicar repetir")).toEqual(["a-2"]);
    expect(ids("duplicar árvore")).toEqual([]);
  });
  it("trata símbolos como texto comum", () => {
    expect(ids("c++")).toEqual(["a-3"]);
  });
  it("não busca com menos de duas letras", () => {
    expect(ids(" a ")).toEqual([]);
    expect(ids("")).toEqual([]);
  });
});
