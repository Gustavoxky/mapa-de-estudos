import { avaliarEtapa as versoes, type Copia, type Fatos as Versoes } from "@/modulos/cenarios/servidor/conferencias/duas-versoes";
import { avaliarEtapa as endereco, type Fatos as Endereco } from "@/modulos/cenarios/servidor/conferencias/endereco-antigo";
import { avaliarEtapa as alheio, type Fatos as Alheio } from "@/modulos/cenarios/servidor/conferencias/pedido-alheio";
import { avaliarEtapa as cache, type Fatos as Cache } from "@/modulos/cenarios/servidor/conferencias/cache-vencido";
import { avaliarEtapa as lideres, type Fatos as Lideres } from "@/modulos/cenarios/servidor/conferencias/dois-lideres";
import { avaliarEtapa as fila, type Fatos as Fila } from "@/modulos/cenarios/servidor/conferencias/fila-travada";
import { avaliarEtapa as processo, avaliarVariante as semRecibos, maiorPausa, type Fatos as Processo } from "@/modulos/cenarios/servidor/conferencias/processo-some";
import { avaliarEtapa as certificado, type Confianca, type Exame } from "@/modulos/cenarios/servidor/conferencias/certificado-vencido";
import { avaliarEtapa as conexoes, avaliarVariante, type Fatos as Conexoes } from "@/modulos/cenarios/servidor/conferencias/sem-conexoes";
import { avaliarEtapa as vendas, type Promocao } from "@/modulos/cenarios/servidor/conferencias/vendeu-demais";
import { avaliarEtapa as apagaram, type Fatos as Apagaram } from "@/modulos/cenarios/servidor/conferencias/apagaram-os-pedidos";
import { avaliarEtapa as cobranca, type Contas } from "@/modulos/cenarios/servidor/conferencias/cobranca-dupla";
import { avaliarEtapa as consulta, type Fatos as Consulta } from "@/modulos/cenarios/servidor/conferencias/consulta-lenta";
import { describe, expect, it } from "vitest";
import { avaliarEtapa as credencial, type Fatos as Credencial } from "@/modulos/cenarios/servidor/conferencias/credencial-vazada";
import { avaliarEtapa as disco, type Fatos as Disco } from "@/modulos/cenarios/servidor/conferencias/disco-cheio";
import { avaliarEtapa as migracao, type Fatos as Migracao } from "@/modulos/cenarios/servidor/conferencias/migracao-travada";
import { lerLoja } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { avaliarEtapa as tempestade, type Fatos as Tempestade } from "@/modulos/cenarios/servidor/conferencias/tempestade";

it("a loja só atende se o último resultado é bom e recente", () => {
  expect(["100 ok\n102\n", "100 ok\n110\n", "100 erro\n100\n", "110\n", ""].map(lerLoja)).toEqual(["atende", "parada", "parada", "sem-dados", "sem-dados"]);
});

describe("a migração que parou tudo", () => {
  const base: Migracao = { loja: "atende", esperando: false, coluna: false, erradas: null, obrigatoria: "nao", falhas: 0 };
  const passou = (etapa: number, f: Partial<Migracao>) => migracao(etapa, { ...base, ...f }).passou;
  it("passa em cada etapa no estado certo", () => {
    expect([passou(0, { esperando: true, loja: "parada" }), passou(1, {}), passou(2, { coluna: true }), passou(3, { coluna: true, erradas: 0, obrigatoria: "sim" })]).toEqual([true, true, true, true]);
  });
  it("e não passa com a loja parada nem pela metade", () => {
    expect([passou(0, {}), passou(0, { esperando: true }), passou(1, { esperando: true }), passou(1, { loja: "parada" }), passou(2, {}), passou(2, { coluna: true, loja: "parada" })]).not.toContain(true);
    for (const f of [{ erradas: 3 }, { erradas: null }, { obrigatoria: "sem-validar" }, { obrigatoria: "nao" }, { loja: "parada" }, { coluna: false }] as Partial<Migracao>[])
      expect(passou(3, { coluna: true, erradas: 0, obrigatoria: "sim", ...f })).toBe(false);
  });
});

describe("o disco encheu", () => {
  const base: Disco = { loja: "atende", caiu: true, responde: true, disco: 30, wal: 64, parados: 0, limite: true };
  const passou = (etapa: number, f: Partial<Disco> = {}) => disco(etapa, { ...base, ...f }).passou;
  it("passa em cada etapa no estado certo", () => expect([0, 1, 2, 3].map((e) => passou(e))).toEqual([true, true, true, true]));
  it("e não passa antes da hora", () => {
    expect([passou(0, { caiu: false }), passou(1, { caiu: false }), passou(1, { responde: false }), passou(2, { parados: 1 }), passou(2, { wal: 250 }), passou(2, { loja: "parada" }),
      passou(3, { limite: false }), passou(3, { responde: false }), passou(3, { loja: "parada" })]).not.toContain(true);
  });
});

describe("a tempestade de tentativas", () => {
  const base: Tempestade = { certos: 100, chamadas: 1, desde: 25, mexeu: false, tentativas: 2 };
  const passou = (etapa: number, f: Partial<Tempestade> = {}) => tempestade(etapa, { ...base, ...f }).passou;
  it("passa em cada etapa no estado certo", () => expect([passou(0, { certos: 3, chamadas: 5 }), passou(0, { certos: null }), passou(1), passou(2)]).toEqual([true, true, true, true]));
  it("e não passa durante o engasgo, sem novas tentativas ou depois de mexer", () => {
    for (const e of [0, 1, 2]) for (const desde of [null, -3]) expect(passou(e, { desde, certos: e ? 100 : 0 })).toBe(false);
    expect([passou(0), passou(0, { certos: 0, desde: 2 }), passou(1, { certos: 94 }), passou(1, { certos: null }), passou(2, { tentativas: 0 }), passou(2, { mexeu: true }),
      passou(2, { desde: 10 }), passou(2, { certos: 60 })]).not.toContain(true);
  });
});

describe("a credencial vazou", () => {
  const limpo: Credencial = { loja: "atende", invasor: [null, null], vazada: false, intrusos: [], recria: false, excesso: [], leituras: 9 };
  const passou = (etapa: number, f: Partial<Credencial> = {}) => credencial(etapa, { ...limpo, ...f }).passou;
  it("passa em cada etapa no estado certo", () => {
    expect([passou(0, { vazada: true, invasor: [null, "loja"] }), passou(1, { invasor: [null, "manutencao"], intrusos: ["manutencao"], recria: true }), passou(2, { excesso: ["é superusuário"] }), passou(3)]).toEqual([true, true, true, true]);
  });
  it("e não passa com a loja parada nem com uma porta aberta", () => {
    for (const e of [0, 1, 2, 3]) expect(passou(e, { loja: "parada" })).toBe(false);
    expect([passou(0, { invasor: ["loja", null] }), passou(1, { vazada: true }), passou(1, { invasor: ["loja", null] }), passou(2, { intrusos: ["manutencao"] }), passou(2, { recria: true }),
      passou(2, { invasor: [null, "manutencao"] }), passou(2, { vazada: true }), passou(3, { excesso: ["altera clientes"] }), passou(3, { intrusos: ["x"] })]).not.toContain(true);
  });
});

describe("apagaram os pedidos", () => {
  const certo: Apagaram = { loja: "atende", faltam: 0, faltamLa: 0, errados: 0, apagaPagos: false, apagaCancelados: true };
  const passou = (etapa: number, f: Partial<Apagaram> = {}) => apagaram(etapa, { ...certo, ...f }).passou;
  it("passa em cada etapa no estado certo", () => {
    expect([passou(0, { faltam: 18000, faltamLa: null }), passou(1, { faltam: 18000 }), passou(2), passou(3)]).toEqual([true, true, true, true]);
  });
  it("e não passa com pedidos faltando, valores trocados, loja parada ou proteção incompleta", () => {
    expect([passou(0), passou(1, { faltamLa: null }), passou(1, { faltamLa: 3 }), passou(2, { faltam: 1 }), passou(2, { errados: 1 }), passou(2, { loja: "parada" }),
      passou(3, { apagaPagos: true }), passou(3, { apagaCancelados: false }), passou(3, { loja: "parada" }), passou(3, { faltam: 1 })]).not.toContain(true);
  });
});

describe("cobrou duas vezes", () => {
  // pedidos 1 e 2 são de antes do ajuste (hora 100); 3 e 4, de depois
  const base: Contas = { pedidos: [[1, 10], [2, 11], [3, 110], [4, 111]], cobrancas: [[1, 1], [2, 2], [3, 1], [4, 3], [5, 4]], estornos: [], queda: 120, ajuste: 100, ligado: true, agora: 200 };
  const passou = (etapa: number, f: Partial<Contas> = {}) => cobranca(etapa, { ...base, ...f }).passou;
  it("passa em cada etapa no estado certo", () => {
    expect([passou(0), passou(1), passou(2, { estornos: [3] })]).toEqual([true, true, true]);
  });
  it("não aceita o ajuste sem uma queda depois dele, nem troca cobrança dupla por pedido sem cobrança", () => {
    expect([passou(1, { ajuste: null }), passou(1, { queda: 105 }), passou(1, { ligado: false }), passou(1, { agora: 130 }), passou(1, { cobrancas: [...base.cobrancas, [6, 4]] }), passou(1, { cobrancas: base.cobrancas.slice(0, 4) })]).not.toContain(true);
  });
  it("não aceita estorno de menos, de mais, nem contas que nunca estiveram erradas", () => {
    expect([passou(2), passou(2, { estornos: [1, 3] }), passou(2, { cobrancas: [[1, 1], [2, 2], [3, 3], [4, 4]] }), passou(0, { cobrancas: [[1, 1]] })]).not.toContain(true);
  });
  it("não cobra pressa: um pedido recém-criado ainda pode estar na fila", () => {
    expect(passou(2, { estornos: [3], pedidos: [...base.pedidos, [5, 195]] })).toBe(true);
  });
});

describe("a consulta que ficou lenta", () => {
  const certo: Consulta = { lista: 1, painel: 5, importados: 6000, indiceValido: true, limites: { pedidos: 5000, envios: 5000 } };
  const passou = (etapa: number, f: Partial<Consulta> = {}) => consulta(etapa, { ...certo, ...f }).passou;
  it("passa em cada etapa no estado certo", () => {
    expect([passou(0, { importados: 0 }), passou(1, { limites: { pedidos: 200_050 } }), passou(2)]).toEqual([true, true, true]);
  });
  it("e não passa com tela lenta ou sem medida, sem a importação ou com o autovacuum distante", () => {
    expect([passou(0, { lista: 20 }), passou(0, { indiceValido: false }), passou(0, { lista: null }), passou(1, { importados: 0 }), passou(1, { painel: 1100 }), passou(1, { painel: null }),
      passou(2, { limites: { pedidos: 5000, envios: 50_050 } }), passou(2, { limites: { pedidos: null } }), passou(2, { painel: 1100 })]).not.toContain(true);
  });
});

describe("o certificado venceu", () => {
  const semCadeia = "unable to get local issuer certificate";
  const exame: Exame = { antiga: semCadeia, nova: "", emDia: true, gancho: 50, renovacao: 100, trocas: [[10, "antiga"], [100, "nova"]] };
  const confianca: Confianca = { confia: ["nova"], outros: 0, ultimo: [200, "ok"], erros: [20, 30], agora: 201 };
  const passou = (etapa: number, e: Partial<Exame> = {}, c: Partial<Confianca> = {}) => certificado(etapa, { ...exame, ...e }, { ...confianca, ...c }).passou;
  it("passa em cada etapa no estado certo", () => {
    expect([passou(0, { antiga: "", nova: semCadeia }, { confia: ["antiga"] }), passou(1, { antiga: "", nova: semCadeia }), passou(2)]).toEqual([true, true, true]);
  });
  it("não aceita o certificado vencido, a cadeia incompleta nem a loja que passou a confiar em qualquer coisa", () => {
    expect([passou(0, { antiga: "certificate has expired", nova: semCadeia }), passou(0, { nova: semCadeia }), passou(0, {}, { ultimo: [200, "erro"] }), passou(0, {}, { agora: 300 }), passou(2, {}, { outros: 1 })]).not.toContain(true);
  });
  it("só aceita a rotina provada depois do script, e a raiz trocada sem falhas por perto", () => {
    expect([passou(1, { gancho: null }), passou(1, { gancho: 101 }), passou(1, { emDia: false }), passou(2, { nova: semCadeia, antiga: "" }), passou(2, {}, { confia: ["antiga", "nova"] }), passou(2, {}, { erros: [99] }), passou(2, {}, { erros: [150] })]).not.toContain(true);
  });
  it("conta só a última troca, para a pessoa poder repetir", () => {
    expect(passou(2, { trocas: [[10, "antiga"], [40, "nova"], [60, "antiga"], [100, "nova"], [120, "nova"]] }, { erros: [41, 42] })).toBe(true);
  });
});

describe("vendeu o que não tinha", () => {
  const p = (f: Partial<Promocao>): Promocao => ({ id: 1, tipo: "unidade", oferta: 100, fim: true, deadlocks: 0, erros: 0, teclados: 100, mouses: 0, ...f });
  const kit = (f: Partial<Promocao> = {}) => p({ tipo: "kit", mouses: 100, ...f });
  it("passa em cada etapa no estado certo, olhando a última promoção do tipo", () => {
    const ruim = p({ teclados: 320 });
    expect([vendas(0, [ruim, p({})]).passou, vendas(1, [ruim, p({}), kit({ deadlocks: 9 })]).passou, vendas(2, [kit({ deadlocks: 9 }), kit(), ruim]).passou]).toEqual([true, true, true]);
  });
  it("e não passa vendendo a mais, a menos, pela metade ou com deadlock", () => {
    expect([vendas(0, []), vendas(0, [p({})]), vendas(1, [p({}), p({ teclados: 101 })]), vendas(1, [p({ teclados: 60, erros: 40 })]), vendas(1, [p({ fim: false })]),
      vendas(2, [p({})]), vendas(2, [kit({ deadlocks: 1 })]), vendas(2, [kit({ mouses: 99 })]), vendas(2, [kit({ teclados: 90, mouses: 90 })])].map((r) => r.passou)).not.toContain(true);
  });
});

it("nas outras causas da loja parada, só vale gravar depois que o problema apareceu", () => {
  expect([{ loja: "atende", agiu: true }, { loja: "atende", agiu: false }, { loja: "parada", agiu: true }, { loja: "sem-dados", agiu: true }].map((f) => avaliarVariante(f as Parameters<typeof avaliarVariante>[0]).passou)).toEqual([true, false, false, false]);
});

describe("acabaram as conexões", () => {
  const certo: Conexoes = { loja: "atende", faltou: true, relatorio: 5, painel: 17, limite: 5, prazo: 10, ultimoRelatorio: 3, painelEstreou: true, reservadas: 5, lojaUsaReserva: true, limitePainel: -1 };
  const passou = (etapa: number, f: Partial<Conexoes> = {}) => conexoes(etapa, { ...certo, ...f }).passou;
  it("passa em cada etapa no estado certo", () => {
    expect([passou(0, { limite: -1, prazo: 0 }), passou(1, { reservadas: 0 }), passou(2)]).toEqual([true, true, true]);
  });
  it("e não passa com a loja parada", () => {
    for (const e of [0, 1, 2]) expect(passou(e, { loja: "parada" })).toBe(false);
  });
  it("nem antes do problema, nem com contenção pela metade", () => {
    expect([passou(0, { faltou: false }), passou(1, { limite: -1 }), passou(1, { limite: 0 }), passou(1, { limite: 25 }), passou(1, { prazo: 0 }), passou(1, { prazo: 90 }), passou(1, { relatorio: 27 }), passou(1, { ultimoRelatorio: 60 }),
      passou(2, { painelEstreou: false }), passou(2, { limitePainel: 3 }), passou(2, { reservadas: 0 }), passou(2, { lojaUsaReserva: false }), passou(2, { painel: 0 })]).not.toContain(true);
  });
});

describe("a mensagem que trava a fila", () => {
  const certo: Fila = { atraso: [0, 1, 2, 0], aoFalhar: "separar", descartadas: 0, separadas: 4, separadasDepois: 0, novasDepois: 2, errados: [], reprocesso: { hora: 1, total: 4, falhas: 0 }, regressoes: 0 };
  const passou = (etapa: number, f: Partial<Fila> = {}) => fila(etapa, { ...certo, ...f }).passou;
  it("passa em cada etapa no estado certo", () => {
    expect([passou(0, { errados: [6], novasDepois: 0, reprocesso: null }), passou(1, { reprocesso: null }), passou(2)]).toEqual([true, true, true]);
  });
  it("e não passa com partição parada nem com mensagem descartada", () => {
    for (const e of [0, 1, 2]) expect([passou(e, { atraso: [0, 0, 30, 0] }), passou(e, { descartadas: 1 })]).toEqual([false, false]);
  });
  it("nem com erro engolido, preço velho ou reprocessamento que volta no tempo", () => {
    expect([passou(0, { aoFalhar: "insistir" }), passou(0, { separadas: 0 }), passou(1, { separadasDepois: 1 }), passou(1, { novasDepois: 0 }), passou(1, { errados: [6] }),
      passou(2, { reprocesso: null }), passou(2, { reprocesso: { hora: 1, total: 0, falhas: 0 } }), passou(2, { reprocesso: { hora: 1, total: 4, falhas: 1 } }), passou(2, { regressoes: 1 }), passou(2, { errados: [6] })]).not.toContain(true);
  });
});

describe("dois líderes", () => {
  const certo: Lideres = { velhasAceitas: 1, velhasAceitasDesdeRegra: 0, ultimaValida: 1, congelou: 200, regra: 100, ajuste: 150, acordou: true, buraco: 5, trocas: 1, congelamentos: 1 };
  const passou = (etapa: number, f: Partial<Lideres> = {}) => lideres(etapa, { ...certo, ...f }).passou;
  it("passa em cada etapa no estado certo", () => {
    expect([passou(0), passou(1, { ajuste: 0, buraco: 15 }), passou(2)]).toEqual([true, true, true]);
  });
  it("e não passa sem congelar depois da mudança, com gravação velha aceita, sem ninguém gravando ou com trocas à toa", () => {
    expect([passou(0, { velhasAceitas: 0 }), passou(1, { congelou: null }), passou(1, { congelou: 50 }), passou(1, { velhasAceitasDesdeRegra: 1 }), passou(1, { acordou: false }), passou(1, { ultimaValida: 30 }), passou(1, { acordou: false, ultimaValida: 60 }),
      passou(2, { ajuste: 0 }), passou(2, { congelou: 120 }), passou(2, { buraco: 15 }), passou(2, { trocas: 3 }), passou(2, { velhasAceitasDesdeRegra: 1 }), passou(2, { acordou: false }), passou(2, { ultimaValida: 9 })]).not.toContain(true);
  });
});

describe("o cache venceu inteiro", () => {
  // viradas em 100, 120, 140...; erros(h) diz quantos dos 100 pedidos do segundo falharam
  const ver = (etapa: number, erros: (s: number) => number, { agora = 139, ajuste = 110 as number | null, consultas = 60 } = {}) => {
    const contas: Cache["contas"] = Array.from({ length: agora - 90 }, (_, i) => 90 + i).map((h) => [h, 100 - erros(h % 20), erros(h % 20), h % 20 === 1 ? consultas : 0]);
    return cache(etapa, { contas, agora, ajuste }).passou;
  };
  const sempre = () => 80, cinco = (s: number) => (s < 5 ? 60 : 0), nunca = () => 0;
  it("distingue a loja que não volta, a que volta e a que nem percebe", () => {
    expect([ver(0, sempre), ver(0, cinco), ver(1, sempre), ver(1, cinco), ver(2, cinco), ver(2, nunca)]).toEqual([true, false, false, true, false, true]);
  });
  it("só conta viradas depois do ajuste, e exige que os preços tenham mudado", () => {
    expect([ver(0, sempre, { agora: 105 }), ver(1, cinco, { ajuste: 125 }), ver(1, cinco, { ajuste: null }), ver(2, nunca, { ajuste: 125 }), ver(2, nunca, { agora: 130, ajuste: 110 }), ver(2, nunca, { consultas: 3 })]).not.toContain(true);
  });
});

it("nas outras causas da falta de recibos, mede reinícios e pausas", () => {
  const seguidas = Array.from({ length: 40 }, (_, i) => 60 + i), buraco = seguidas.filter((h) => h < 80 || h > 86);
  expect([maiorPausa(seguidas, 100), maiorPausa(buraco, 100), maiorPausa(seguidas, 106), maiorPausa([], 100), maiorPausa(buraco, 112)]).toEqual([1, 8, 7, 25, 13]);
  const certo = { vida: 30, cresceu: 0, pausa: 2 };
  expect([{}, { vida: 20 }, { cresceu: 20 }, { pausa: 7 }].map((f) => semRecibos({ ...certo, ...f }).passou)).toEqual([true, false, false, false]);
});

describe("o processo que some", () => {
  const certo: Processo = { mortes: 2, retrato: 30, vida: 40, cresceu: 1, memoria: 45, publicou: 200, desligar: 100, agora: 220, mortesPublicando: 0, perdidos: [90, 150], recebe: true };
  const passou = (etapa: number, f: Partial<Processo> = {}) => processo(etapa, { ...certo, ...f }).passou;
  it("passa em cada etapa no estado certo", () => {
    expect([passou(0, { cresceu: 30 }), passou(1, { publicou: null }), passou(1, { cresceu: 7 }), passou(2)]).toEqual([true, true, true, true]);
  });
  it("e não passa sem prova, com memória crescendo ou com pedidos perdidos ao publicar", () => {
    expect([passou(0, { mortes: 0 }), passou(0, { retrato: 0 }), passou(0, { retrato: 8 }), passou(1, { vida: 10 }), passou(1, { cresceu: 20 }), passou(1, { recebe: false }),
      passou(2, { publicou: null }), passou(2, { publicou: 90 }), passou(2, { agora: 203 }), passou(2, { perdidos: [200] }), passou(2, { mortesPublicando: 1 }), passou(2, { recebe: false })]).not.toContain(true);
  });
});

describe("duas versões no ar", () => {
  const copia = (versao: string, antigo: boolean, novo: boolean, ...grava: string[]): Copia => ({ versao, le: { antigo, novo }, grava });
  const v1 = copia("v1", true, false, "total"), v2b = copia("v2b", true, true, "total_centavos"), v2 = copia("v2", false, true, "total_centavos"), duplo = copia("v3", true, true, "total+total_centavos");
  const passou = (etapa: number, loja1: Copia, loja2: Copia, f: Partial<Versoes> = {}) =>
    versoes(etapa, { antigos: 500, novos: 50, semCentavos: 500, copias: { loja1, loja2 }, gravouNovo: true, haQuanto: 20, errosAgora: 0, errosNaEntrada: 0, errosNaVersao: 0, ...f }).passou;
  const so = { antigos: 0, semCentavos: 0 };
  it("passa em cada etapa no estado certo, também gravando os dois campos no caminho", () => {
    expect([passou(0, v1, v1, { novos: 0 }), passou(1, v2b, v2b), passou(1, duplo, duplo), passou(2, v2, v2, so)]).toEqual([true, true, true, true]);
  });
  it("não aceita voltar só o código, mesmo sem erros recentes", () => {
    expect([passou(0, v1, v1), passou(0, v1, v1, { gravouNovo: false, novos: 0 }), passou(0, v1, v2)]).not.toContain(true);
  });
  it("nem uma troca com erros, pela metade ou que deixa o formato antigo", () => {
    expect([passou(1, v2b, v1), passou(1, v2, v2), passou(1, v2b, v2b, { errosNaEntrada: 1 }), passou(1, v2b, v2b, { haQuanto: 2 }),
      passou(2, v2, v2), passou(2, v2b, v2, so), passou(2, duplo, duplo, so), passou(2, v2, v2, { ...so, errosNaVersao: 2 })]).not.toContain(true);
  });
});

describe("metade no endereço antigo", () => {
  const linha = (...partes: [ate: number, quem: string][]): [number, string][] => Array.from({ length: 200 }, (_, h) => [h, partes.find(([ate]) => h < ate)![1]]);
  const todas = (quem: string) => linha([999, quem]), base = { agora: 199.5, aponta: "novo", ttl: 40, mudou: 100, novoLigado: true };
  const passou = (etapa: number, loja1: [number, string][], loja2: [number, string][], f: Partial<Endereco> = {}) => endereco(etapa, { ...base, lojas: { loja1, loja2 }, ...f }).passou;
  const queda = { aponta: "antigo", ttl: 3, novoLigado: false }, rapida = linha([95, "novo"], [104, "-"], [999, "antigo"]);
  it("passa em cada etapa no estado certo", () => {
    expect([passou(0, todas("novo"), todas("antigo")), passou(1, todas("novo"), todas("novo")), passou(2, rapida, rapida, queda)]).toEqual([true, true, true]);
  });
  it("e não passa com alguém preso, com erro ou com uma troca lenta ou ensaiada sem queda", () => {
    expect([passou(0, todas("antigo"), todas("antigo")), passou(0, todas("novo"), todas("novo"), { aponta: "antigo" }), passou(1, todas("novo"), todas("antigo")), passou(1, todas("novo"), todas("-")),
      passou(2, rapida, rapida), passou(2, rapida, rapida, { ...queda, aponta: "novo" }), passou(2, rapida, linha([95, "novo"], [130, "-"], [999, "antigo"]), queda), passou(2, rapida, linha([95, "novo"], [999, "-"]), queda),
      passou(2, linha([101, "novo"], [999, "antigo"]), linha([101, "novo"], [999, "antigo"]), queda)]).not.toContain(true);
  });
});

describe("o pedido do vizinho", () => {
  const certo: Alheio = { explorou: true, proprio: 200, alheio: 404, atendimento: 200, minhaLista: true, listaAlheia: false, listaAtendimento: true, relato: [128, 761], conta: 128, pedidos: 761 };
  const passou = (etapa: number, f: Partial<Alheio> = {}) => alheio(etapa, { ...certo, ...f }).passou;
  it("passa em cada etapa no estado certo, com 404 ou 403", () => {
    expect([passou(0, { alheio: 200, relato: null }), passou(1, { relato: null }), passou(1, { alheio: 403 }), passou(2)]).toEqual([true, true, true, true]);
  });
  it("e não passa com uma porta aberta, com gente barrada à toa nem com a conta errada", () => {
    expect([passou(0, { explorou: false }), passou(1, { alheio: 200 }), passou(1, { listaAlheia: true }), passou(1, { proprio: 404 }), passou(1, { minhaLista: false }), passou(1, { atendimento: 404 }), passou(1, { listaAtendimento: false }), passou(1, { alheio: 500 }),
      passou(2, { relato: null }), passou(2, { relato: [7, 761] }), passou(2, { relato: [128, 946] }), passou(2, { alheio: 200 })]).not.toContain(true);
  });
});
