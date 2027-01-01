// @vitest-environment jsdom
import { expect, it } from "vitest";
import { comAjudas, duracao, guardarFeitas, lerFeitas, passarEtapa, type Feitas } from "@/modulos/cenarios/feitas";
import { CHAVE } from "@/modulos/progresso/usar-progresso";

const progresso = () => JSON.parse(localStorage.getItem(CHAVE) ?? "{}").cen?.c;

it("o resultado sem ajuda só é guardado na última etapa, e conferir de novo não o muda", () => {
  let f: Feitas = { vez: "a", etapas: [], semAjuda: { inicio: 1_000, ajudas: ["0-p0"] } };
  f = passarEtapa("c", f, 0, 2, 31_000);
  expect(progresso()).toEqual({ v: false, n: 1, t: 31_000 });
  f = passarEtapa("c", f, 1, 2, 61_000);
  expect(progresso()).toMatchObject({ v: true, n: 2, s: { ajudas: 1, seg: 60 }, rev: { b: 0, t: 61_000 } });
  expect(passarEtapa("c", f, 1, 2, 999_000)).toEqual(f);
  expect(progresso().s).toEqual({ ajudas: 1, seg: 60 });
  // conferir de novo muito depois não é refazer
  passarEtapa("c", f, 1, 2, 61_000 + 30 * 86_400_000);
  expect(progresso().rev.t).toBe(61_000);
});

it("cada subida concluída vira uma tentativa, com o tempo desde o começo dela", () => {
  localStorage.clear();
  const hist = () => JSON.parse(localStorage.getItem(CHAVE) ?? "{}").hist;
  const f = passarEtapa("c", { vez: "a", etapas: [], inicio: 1_000 }, 0, 2, 31_000);
  expect(hist()).toBeUndefined();
  const g = passarEtapa("c", f, 1, 2, 61_000);
  passarEtapa("c", g, 1, 2, 99_000);
  passarEtapa("c", { vez: "b", etapas: [0], semAjuda: { inicio: 100_000, ajudas: [] } }, 1, 2, 160_000);
  expect(hist()).toEqual([{ id: "c", tipo: "cenario", t: 61_000, ok: true, seg: 60 }, { id: "c", tipo: "cenario", t: 160_000, ok: true, seg: 60, ajudas: 0 }]);
});

it("fora do modo, conclui sem resultado", () => {
  localStorage.clear();
  passarEtapa("c", { vez: "a", etapas: [0] }, 1, 2, 5);
  expect(progresso()).toEqual({ v: true, n: 2, t: 5, rev: { b: 0, due: 5 + 7 * 86_400_000, t: 5 } });
});

it("lê o formato antigo e descarta um modo estragado", () => {
  guardarFeitas("c", { vez: "a", etapas: [1] });
  expect(lerFeitas("c")).toEqual({ vez: "a", etapas: [1] });
  localStorage.setItem("mapa-estudos-cenario-c", '{"vez":"a","etapas":[1],"semAjuda":{"inicio":"x"}}');
  expect(lerFeitas("c")).toEqual({ vez: "a", etapas: [1] });
});

it("diz o tempo e as ajudas", () => {
  expect([20, 60, 3599, 3600, 3900].map(duracao)).toEqual(["menos de 1 min", "1 min", "59 min", "1 h", "1 h 5 min"]);
  expect([0, 1, 2].map(comAjudas)).toEqual(["sem ajuda", "com 1 ajuda", "com 2 ajudas"]);
});
