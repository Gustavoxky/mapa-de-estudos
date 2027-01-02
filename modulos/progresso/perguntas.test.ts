import { expect, it } from "vitest";
import { guardarPergunta, julgarPergunta, juntar, lerProgresso, paraRevisar, perguntasVencidas, responder, vazio } from "@/modulos/progresso/progresso";

const DIA = 86_400_000, id = "pensar:x:0", cartao = { id, cenario: true, aula: { id: "x" } };
const escrita = guardarPergunta(vazio, id, "minha resposta", true, 0);

it("só a que faltou o essencial entra na revisão, a partir do dia seguinte", () => {
  expect(julgarPergunta(escrita, id, true, 0).cards).toEqual({});
  const p = julgarPergunta(escrita, id, false, 0);
  expect([perguntasVencidas(p, DIA - 1), perguntasVencidas(p, DIA)]).toEqual([[], [id]]);
  expect(paraRevisar([cartao], p, DIA)).toEqual([cartao]);
  expect(perguntasVencidas(responder(p, id, true, DIA), DIA + 1)).toEqual([]);
});
it("sem julgamento, não aparece nem para quem revisa todos", () => expect(paraRevisar([cartao], escrita, 0, true)).toEqual([]));
it("responder de novo desfaz o julgamento, e chegar ao essencial adia o cartão", () => {
  const p = guardarPergunta(julgarPergunta(escrita, id, false, 0), id, "outra", true, 1);
  expect(p.pen![id]).toEqual({ texto: "outra", visto: true, t: 1 });
  expect(julgarPergunta(p, id, true, DIA).cards[id]).toMatchObject({ b: 1, due: 2 * DIA });
});
it("julgar o que não foi guardado não muda nada", () => expect(julgarPergunta(vazio, id, false, 0)).toBe(vazio));
it("sobrevive à gravação, descarta o estragado e junta pela mais nova", () => {
  const p = julgarPergunta(escrita, id, false, 5);
  expect(lerProgresso(JSON.stringify(p))).toEqual(p);
  expect(lerProgresso(JSON.stringify({ pen: { a: { texto: 1 }, b: { texto: "", visto: true, chegou: "x", t: 1 } } })).pen).toEqual({ b: { texto: "", visto: true, t: 1 } });
  expect(juntar(escrita, p).pen![id]!.chegou).toBe(false);
  expect(juntar(p, vazio)).toEqual(p);
});
