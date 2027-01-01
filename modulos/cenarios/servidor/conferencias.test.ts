import { describe, expect, it } from "vitest";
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
