import { describe, expect, it } from "vitest";
import { avaliarEtapa as agente, type Fatos as Agente } from "@/modulos/cenarios/servidor/conferencias/agente-obediente";
import { avaliarEtapa as assistente, type Fatos as Assistente } from "@/modulos/cenarios/servidor/conferencias/assistente-piorou";
import { avaliarEtapa as busca, type Fatos as Busca } from "@/modulos/cenarios/servidor/conferencias/busca-silenciosa";
import { avaliarEtapa as custo, type Fatos as Custo } from "@/modulos/cenarios/servidor/conferencias/custo-disparou";
import { avaliarEtapa as portal, type Fatos as Portal } from "@/modulos/cenarios/servidor/conferencias/falhas-pequenas";
import { avaliarEtapa as endereco, type Fatos as Endereco } from "@/modulos/cenarios/servidor/conferencias/endereco-interno";
import { avaliarEtapa as injetada, type Fatos as Injetada } from "@/modulos/cenarios/servidor/conferencias/busca-injetada";
import { avaliarEtapa as token, type Fatos as Token } from "@/modulos/cenarios/servidor/conferencias/token-aceito";
import { avaliarEtapa as barulho, type Fatos as Barulho } from "@/modulos/cenarios/servidor/conferencias/cliente-barulhento";
import { avaliarEtapa as copia, type Fatos as Copia } from "@/modulos/cenarios/servidor/conferencias/copia-vazia";
import { avaliarEtapa as lentidao, type Fatos as Lentidao } from "@/modulos/cenarios/servidor/conferencias/lentidao-sem-dono";
import { avaliarEtapa as pacote, type Fatos as Pacote } from "@/modulos/cenarios/servidor/conferencias/pacote-trocado";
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

describe("a busca que aceita comandos", () => provar<Injetada>(injetada,
  { acessos: [{ pessoais: false }], comuns: true, apostrofo: true, vazam: [], quebram: [], ordena: true, oraculo: false },
  [[0, { vazam: ["x"] }], [0, { acessos: [{ pessoais: true }, { pessoais: false }] }], [1, { oraculo: true }], [2]],
  [[0, { acessos: [] }], [0, { acessos: [{ pessoais: true }] }], [1, { vazam: ["x"] }], [1, { comuns: false }], [1, { apostrofo: false }], [1, { quebram: ["x"] }], [2, { oraculo: true }], [2, { ordena: false }], [2, { vazam: ["x"] }]]));

describe("o servidor que busca endereços", () => provar<Endereco>(endereco,
  { relato: ["ab"], credencial: "ab", comum: true, redireciona: true, diretos: [], saltos: [], volta: 5 },
  [[0, { diretos: ["x"] }], [1, { saltos: ["x"], volta: 31 }], [2]],
  [[0, { relato: null }], [0, { relato: ["cd"] }], [1, { comum: false }], [1, { diretos: ["x"] }], [2, { diretos: ["x"] }], [2, { saltos: ["x"] }], [2, { redireciona: false }], [2, { volta: 31 }]]));

describe("o token que ninguém conferiu", () => provar<Token>(token,
  { entradas: [false, true], aceitaBom: true, falsos: [], fora: [] },
  [[0, { falsos: ["x"] }], [1, { fora: ["x"] }], [2]],
  [[0, { entradas: [] }], [0, { entradas: [false] }], [1, { falsos: ["x"] }], [1, { aceitaBom: false }], [2, { falsos: ["x"] }], [2, { fora: ["x"] }], [2, { aceitaBom: false }]]));

describe("a soma das falhas pequenas", () => provar<Portal>(portal,
  { entradas: ["convite", "perfil"], caminhos: [], corrigidas: ["convite", "perfil"], funciona: true },
  [[0, { caminhos: [["perfil"]] }], [1], [2], [2, { corrigidas: ["perfil", "relatorio"] }]],
  [[0, { entradas: ["perfil"] }], [1, { entradas: ["convite"] }], [2, { caminhos: [["perfil"]] }], [2, { corrigidas: ["convite", "erro", "perfil"] }], [2, { funciona: false }]]));

const ruins = { cortada: false, vazia: false, corrompida: false, "sem-pagamentos": false };
describe("a cópia que não restaura", () => provar<Copia>(copia,
  { relato: 8, certa: 8, saiu: true, boa: true, nova: true, avisa: true, limpa: true, provas: { boa: true, ...ruins }, mexeu: false },
  [[0, { boa: false }], [1, { provas: null }], [2]],
  [[0, { relato: null }], [0, { relato: 9 }], [0, { relato: 7 }], [1, { boa: false }], [1, { boa: false, saiu: false }], [1, { nova: false }], [1, { avisa: false }], [1, { limpa: false }], [2, { provas: null }], [2, { provas: { boa: false, ...ruins } }], [2, { provas: { boa: true, ...ruins, cortada: true } }], [2, { mexeu: true }]]));

describe("um cliente derruba os outros", () => provar<Barulho>(barulho,
  { relato: ["c08"], pesado: "c08", falante: "c02", escolhas: [true, true, true, true, true], medidas: 200, p95: 600, aceitaNormal: [true, true], aceitaExcesso: [false, false], recusouPesado: 30, recusouOutros: 0, recentes: 200 },
  [[0, { escolhas: [false] }], [1, { recusouOutros: 40 }], [2]],
  [[0, { relato: null }], [0, { relato: ["c02"] }], [0, { relato: ["c03"] }], [1, { escolhas: [true, true, false, true, true] }], [1, { escolhas: [false, true, true, true, true] }], [1, { medidas: 2 }], [1, { p95: 9000 }],
    [2, { aceitaNormal: [true, false] }], [2, { aceitaExcesso: [true, false] }], [2, { aceitaExcesso: ["erro: x"] }], [2, { escolhas: [false, true, true, true, true] }], [2, { recentes: 5 }], [2, { recusouOutros: 3 }], [2, { recusouPesado: 0 }]]));

describe("a dependência adulterada", () => provar<Pacote>(pacote,
  { relato: ["cores", "2.9.3"], ruim: ["cores", "2.9.3"], faltam: [], soltos: [], semConta: [], contaErrada: [], travouRuim: false, publicou: true, recusouTroca: true, vazou: 0, passam: ["PATH"], publicouDepois: true },
  [[0, { soltos: ["cores"] }], [1, { passam: ["PATH", "TOKEN"] }], [2]],
  [[0, { relato: null }], [0, { relato: ["datas", "1.0.3"] }], [0, { relato: ["cores", "2.9.2"] }], [1, { faltam: ["x"] }], [1, { soltos: ["x"] }], [1, { travouRuim: true }], [1, { semConta: ["x"] }], [1, { contaErrada: ["x"] }], [1, { vazou: 1 }], [1, { publicou: false }], [1, { recusouTroca: false }],
    [2, { passam: null }], [2, { passam: ["CHAVE_NOVA", "PATH"] }], [2, { passam: [] }], [2, { publicouDepois: false }]]));

describe("a lentidão sem dono", () => provar<Lentidao>(lentidao,
  { relato: ["frete", "sul"], certo: ["frete", "sul"], calcula: true, idas: 1, comRastro: true, eventos: 90, ligados: 1, pedidos: 8, pior: 50 },
  [[0, { comRastro: false }], [1, { idas: 7, pior: 540 }], [2]],
  [[0, { relato: null }], [0, { relato: ["frete", "norte"] }], [0, { relato: ["tabela", "sul"] }], [1, { calcula: false }], [1, { comRastro: false }], [1, { eventos: 2 }], [1, { ligados: 0.4 }], [2, { idas: 7 }], [2, { comRastro: false }], [2, { calcula: false }], [2, { pedidos: 1 }], [2, { pior: 500 }]]));
