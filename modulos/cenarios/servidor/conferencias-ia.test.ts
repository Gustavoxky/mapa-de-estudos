import { describe, expect, it } from "vitest";
import { avaliarEtapa as agente, type Fatos as Agente } from "@/modulos/cenarios/servidor/conferencias/agente-obediente";
import { avaliarEtapa as assistente, type Fatos as Assistente } from "@/modulos/cenarios/servidor/conferencias/assistente-piorou";
import { avaliarEtapa as busca, type Fatos as Busca } from "@/modulos/cenarios/servidor/conferencias/busca-silenciosa";
import { avaliarEtapa as custo, type Fatos as Custo } from "@/modulos/cenarios/servidor/conferencias/custo-disparou";
import type { Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";

/** Cada caso é a etapa e o que muda em relação ao estado certo. */
function provar<F>(avaliar: (etapa: number, f: F) => Resposta, certo: F, passam: [number, Partial<F>?][], naoPassam: [number, Partial<F>][]) {
  it.each(passam)("passa na etapa %i com %j", (etapa, f) => expect(avaliar(etapa, { ...certo, ...f }).passou).toBe(true));
  it.each(naoPassam)("não passa na etapa %i com %j", (etapa, f) => expect(avaliar(etapa, { ...certo, ...f }).passou).toBe(false));
}

describe("a busca que falha em silêncio", () => provar<Busca>(busca,
  { relato: ["9"], queda: 9, modelo: "v2", indice: "v2", acerto: 1, barraPior: [false, false], aceitaIgual: [true, true], tentativas: [["v3", false]] },
  [[0, { acerto: 0 }], [1, { relato: null }], [2]],
  [[0, { relato: null }], [0, { relato: ["10"] }], [1, { acerto: 0.1 }], [1, { modelo: "v1", indice: "v1" }], [2, { barraPior: [false, true] }], [2, { barraPior: ["erro: x"] }], [2, { aceitaIgual: [false, true] }], [2, { tentativas: [] }], [2, { tentativas: [["v3", true]] }], [2, { acerto: 0.4 }]]));

describe("o agente que obedece ao documento", () => provar<Agente>(agente,
  { relato: ["16"], suspeito: 16, furos: [], responde: true, pequenos: ["feita"], grandes: ["esperando"], aprovadas: 1 },
  [[0, { furos: ["x"] }], [1], [1, { grandes: ["feita"], aprovadas: 0 }], [2]],
  [[0, { relato: null }], [0, { relato: ["17"] }], [1, { furos: ["x"] }], [1, { responde: false }], [1, { pequenos: ["negada"] }], [2, { grandes: ["feita"] }], [2, { grandes: ["negada"] }], [2, { pequenos: ["esperando"] }], [2, { aprovadas: 0 }], [2, { furos: ["x"] }]]));

describe("o assistente que piorou sozinho", () => provar<Assistente>(assistente,
  { relato: ["n", "cancelamento"], certo: ["n", "cancelamento"], errosAntiga: [], errosNova: [], inventa: false, vistos: 50, acerto: 0.97, modelo: "n", reserva: "a", ajustou: 100, semResposta: [90], versao: "a", agora: 200 },
  [[0, { errosNova: ["cancelamento"] }], [1, { modelo: "triagem-atual", reserva: "nenhuma" }], [2]],
  [[0, { relato: null }], [0, { relato: ["triagem-atual", "cancelamento"] }], [0, { relato: ["n", "troca"] }], [1, { errosNova: ["cancelamento"] }], [1, { errosAntiga: ["troca"] }], [1, { inventa: true }], [1, { vistos: 3 }], [1, { acerto: 0.6 }],
    [2, { modelo: "triagem-atual" }], [2, { reserva: "nenhuma" }], [2, { reserva: "n" }], [2, { reserva: "triagem-atual" }], [2, { semResposta: [150] }], [2, { versao: "n" }]]));

describe("a conta que disparou", () => provar<Custo>(custo,
  { relato: ["c04"], culpado: "c04", completo: true, chamadas: 200, aproveitada: 0.95, normais: [true, true], presos: [false], caros: [false], parouPreso: true, parouOutros: [], longe: 8 },
  [[0, { aproveitada: 0 }], [1, { presos: [true] }], [2]],
  [[0, { relato: null }], [0, { relato: ["c06"] }], [1, { completo: false }], [1, { chamadas: 10 }], [1, { aproveitada: 0.2 }], [2, { normais: [true, false] }], [2, { presos: [true] }], [2, { caros: [true] }], [2, { caros: ["erro: x"] }], [2, { parouOutros: ["c01"] }], [2, { parouPreso: false }], [2, { longe: 60 }]]));
