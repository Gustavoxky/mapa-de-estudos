import { describe, expect, it } from "vitest";
import { cenarios } from "@/modulos/cenarios/cenarios";
import { partes, referencias } from "@/modulos/cenarios/relatorios";
import { incidentes, observar, sortear } from "@/modulos/cenarios/incidentes";

describe("incidentes", () => {
  it.each(incidentes.map((i) => [i.id, i] as const))("%s descreve todas as máquinas e não entrega o nome do cenário", (id, i) => {
    const c = cenarios.find((x) => x.id === id)!;
    expect(Object.keys(i.maquinas).sort()).toEqual(c.servicos.map((s) => s.id).sort());
    expect(i.etapas.length).toBeGreaterThan(0);
    if (i.repetir !== undefined) expect(i.provocar).toBeDefined();
    for (const e of [...i.etapas, i.repetir ?? 0]) expect(c.etapas[e]).toBeDefined();
    for (const a of [...i.acoes, ...(i.provocar ? [i.provocar] : [])]) expect(c.acoes.map((x) => x.id)).toContain(a);
    expect([i.alerta, i.meta, ...Object.values(i.maquinas)].join(" ").toLowerCase()).not.toContain(c.nome.toLowerCase());
  });
});

it("todo incidente tem pontos para cada parte do relatório, sem repetir", () => {
  expect(Object.keys(referencias).sort()).toEqual(incidentes.map((i) => i.id).sort());
  for (const r of Object.values(referencias)) {
    const pontos = partes.flatMap((p) => r[p]);
    for (const p of partes) expect(r[p].length).toBeGreaterThan(1);
    expect(new Set(pontos).size).toBe(pontos.length);
  }
});

describe("sortear", () => {
  const ids = ["a", "b", "c"];
  it("prefere os não resolvidos, pula os que estão no ar e evita o último", () => {
    expect([0, 0.5, 0.99].map((x) => sortear(ids, { noAr: [], resolvidos: [] }, x))).toEqual(ids);
    expect(sortear(ids, { noAr: [], resolvidos: ["a", "c"] }, 0.99)).toBe("b");
    expect(sortear(ids, { noAr: ["b"], resolvidos: ["a", "c"] }, 0)).toBe("a");
    expect(sortear(ids, { noAr: [], resolvidos: ids, ultimo: "a" }, 0)).toBe("b");
    expect(sortear(ids, { noAr: ["a", "b"], resolvidos: [], ultimo: "c" }, 0)).toBe("c");
    expect(sortear(ids, { noAr: ids, resolvidos: [] }, 0)).toBeNull();
  });
});

describe("observar", () => {
  const rodar = async (serie: (t: number) => boolean) => {
    let t = 0;
    const avisos: (number | null)[] = [];
    const r = await observar(async () => serie(t / 1000), { prazo: 10, firme: 6 }, (s) => avisos.push(s), () => t, async (ms) => { t += ms; });
    return { ...r, avisos, t };
  };
  it("só aceita o que continua bem, e conta o tempo desde que melhorou", async () => {
    expect(await rodar((s) => s >= 4)).toEqual({ resultado: "resolvido", desde: 4000, avisos: [null, null, 0, 2, 4], t: 10_000 });
  });
  it("recusa o que não melhora no prazo e o que melhora e volta", async () => {
    expect(await rodar(() => false)).toMatchObject({ resultado: "continua", t: 10_000 });
    expect(await rodar((s) => s < 4)).toMatchObject({ resultado: "voltou", t: 4000 });
  });
});
