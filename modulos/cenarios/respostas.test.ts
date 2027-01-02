import { expect, it } from "vitest";
import { cenarios } from "@/modulos/cenarios/cenarios";
import { cartoesDePensar, respostas } from "@/modulos/cenarios/respostas";
import { banco } from "@/modulos/cenarios/respostas/banco";
import { carga } from "@/modulos/cenarios/respostas/carga";
import { filas } from "@/modulos/cenarios/respostas/filas";
import { ia } from "@/modulos/cenarios/respostas/ia";
import { seguranca } from "@/modulos/cenarios/respostas/seguranca";

it.each(Object.entries(respostas))("%s responde todas as etapas, com pontos diferentes e um depende", (id, lista) => {
  expect(lista).toHaveLength(cenarios.find((c) => c.id === id)!.etapas.length);
  for (const { pontos, depende } of lista) {
    expect(pontos.length).toBeGreaterThan(2);
    expect(pontos.length).toBeLessThan(5);
    expect(new Set(pontos).size).toBe(pontos.length);
    for (const x of [...pontos, depende]) expect(x).toMatch(/^[A-ZÀ-Ý0-9"].*[.?]$/);
  }
});

it("nenhum cenário fica sem resposta, nem em dois grupos", () => {
  expect(Object.keys(respostas).sort()).toEqual(cenarios.map((c) => c.id).sort());
  expect([banco, carga, filas, ia, seguranca].flatMap((g) => Object.keys(g))).toHaveLength(cenarios.length);
});

it("cada resposta vira um cartão com a pergunta da sua etapa", () => {
  expect(new Set(cartoesDePensar.map((c) => c.id)).size).toBe(Object.values(respostas).flat().length);
  const c = cartoesDePensar.find((x) => x.id === "pensar:fila-travada:2")!;
  expect(c.pergunta).toContain("aumente 10%");
  expect(c.resposta).toContain("valor inteiro");
});
