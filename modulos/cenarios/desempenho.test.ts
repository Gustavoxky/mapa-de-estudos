import { describe, expect, it } from "vitest";
import { assuntos as reais, cenarios } from "@/modulos/cenarios/cenarios";
import { sugerir, type Assunto } from "@/modulos/cenarios/desempenho";
import { anotar, guardarCenario, vazio, type Progresso, type Tentativa } from "@/modulos/progresso/progresso";

const DIA = 86_400_000, AGORA = 100 * DIA;
const c = (id: string) => ({ id, nome: id, minutos: 30, etapas: 2 });
const assuntos: Assunto[] = [{ nome: "Banco", cor: "verde", cenarios: [c("b1"), c("b2")] }, { nome: "Filas", cor: "ciano", cenarios: [c("f1"), c("f2")] }];
/** Conclui `id` no dia dado; sem `ajudas`, com tudo à mostra. */
const fez = (p: Progresso, id: string, dia: number, ajudas?: number) =>
  anotar(guardarCenario(p, id, 2, 2, dia * DIA), { id, tipo: "cenario", t: dia * DIA, ok: true, ...(ajudas !== undefined && { ajudas }) });
const plantao = (p: Progresso, id: string, dia: number, ok: boolean) => anotar(p, { id, tipo: "plantao", t: dia * DIA, ok } satisfies Tentativa);
const sugestao = (p: Progresso) => { const s = sugerir(assuntos, p, AGORA); return s && [s.assunto.nome, s.cenario.id, s.motivo]; };

it("todo cenário está em um assunto só", () => {
  expect(reais.flatMap((a) => a.cenarios.map((x) => x.id)).sort()).toEqual(cenarios.map((x) => x.id).sort());
});

describe("sugerir", () => {
  it("não sugere sem dados, com uma tentativa só ou quando tudo vai bem", () => {
    expect(sugestao(vazio)).toBeNull();
    expect(sugestao(fez(vazio, "b1", 99))).toBeNull();
    expect(sugestao(fez(fez(fez(vazio, "b1", 98, 0), "b2", 99, 1), "f1", 99, 0))).toBeNull();
  });
  it("aponta o assunto com menos autonomia e um cenário ainda não feito", () => {
    const p = plantao(fez(fez(fez(vazio, "b1", 98, 0), "b2", 98, 0), "f1", 98), "f1", 99, false);
    expect(sugestao(p)).toEqual(["Filas", "f2", "Você usou ajuda ou desistiu em 2 das últimas 2 vezes."]);
  });
  it("prefere o vencido, e o mais antigo quando todos foram feitos e nenhum venceu", () => {
    expect(sugestao(fez(fez(vazio, "f1", 99), "f2", 80))![1]).toBe("f2");
    expect(sugestao(fez(fez(vazio, "f1", 99), "f2", 98))![1]).toBe("f2");
  });
  it("olha só as quatro últimas: quem melhorou deixa de ser cobrado", () => {
    let p = fez(fez(vazio, "f1", 90), "f2", 91);
    for (const d of [95, 96, 97, 98]) p = fez(p, "f1", d, 0);
    expect(sugestao(p)).toEqual(["Banco", "b1", "Você ainda não praticou este assunto."]);
  });
});
