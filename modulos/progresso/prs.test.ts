import { expect, it } from "vitest";
import { juntar, lerProgresso, mudarPr, vazio } from "@/modulos/progresso/progresso";

it("guarda por partes, sobrevive à gravação e descarta o estragado", () => {
  const um = mudarPr(vazio, "x", { comentarios: { "0:1": { peso: "impede", texto: "oi" } } }, 1), dois = mudarPr(um, "x", { decisao: "aprovar", v: true, de: 3, achou: ["a"] }, 2);
  expect(dois.prs!.x).toEqual({ v: true, comentarios: { "0:1": { peso: "impede", texto: "oi" } }, decisao: "aprovar", achou: ["a"], de: 3, t: 2 });
  expect(lerProgresso(JSON.stringify(dois))).toEqual(dois);
  expect(lerProgresso(JSON.stringify({ prs: { a: { ...dois.prs!.x, comentarios: null }, b: { ...dois.prs!.x, comentarios: { z: 1 } }, c: { ...dois.prs!.x, achou: [1] } } })).prs).toBeUndefined();
});
it("ao juntar cópias, vale a mais nova, e revisado continua revisado", () => {
  const feito = mudarPr(vazio, "x", { v: true, decisao: "aprovar" }, 1), refeito = mudarPr(vazio, "x", {}, 2);
  expect(juntar(feito, refeito).prs!.x).toMatchObject({ v: true, t: 2, comentarios: {} });
  expect(juntar(feito, vazio)).toEqual(feito);
});
