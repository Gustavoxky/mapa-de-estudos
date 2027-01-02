import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { trilhas } from "@/modulos/aulas/conteudo";
import { cenarios } from "@/modulos/cenarios/cenarios";
import { partes, referencias } from "@/modulos/cenarios/relatorios";
import { incidentes, observar, sortear } from "@/modulos/cenarios/incidentes";

const aulas = trilhas.flatMap((t) => t.aulas.map((a) => a.id));

describe("incidentes", () => {
  it.each(incidentes.map((i) => [i.id, i] as const))("%s descreve todas as máquinas e não entrega o nome do cenário", (id, i) => {
    const c = cenarios.find((x) => x.id === i.cenario)!, nome = i.nome ?? c.nome;
    expect(Object.keys(i.maquinas).sort()).toEqual(c.servicos.map((s) => s.id).sort());
    expect(i.etapas.length).toBeGreaterThan(0);
    if (i.repetir !== undefined) expect(i.provocar).toBeDefined();
    for (const e of [...i.etapas, i.repetir ?? 0]) expect(c.etapas[e]).toBeDefined();
    for (const a of [...i.acoes, ...(i.provocar ? [i.provocar] : [])]) expect(c.acoes.map((x) => x.id)).toContain(a);
    expect([i.alerta, i.meta, ...Object.values(i.maquinas)].join(" ").toLowerCase()).not.toContain(nome.toLowerCase());
    expect(id).toBe(i.variante ? `${i.cenario}.${id.split(".")[1]}` : i.cenario);
  });
});

it("as causas de um mesmo ambiente só diferem no que aparece depois de resolver", () => {
  const visivel = ({ id: _i, variante: _v, nome: _n, aula: _a, causa: _c, ...resto }: (typeof incidentes)[number]) => resto;
  for (const i of incidentes.filter((x) => x.variante)) {
    expect(i.nome).toBeTruthy();
    if (i.aula) expect(aulas).toContain(i.aula);
    expect(i.variante).toMatch(/^[b-z]$/); // não pode dizer a causa a quem rodar env
    expect(visivel(i)).toEqual(visivel(incidentes.find((x) => x.id === i.cenario)!));
    expect(readFileSync(`modulos/cenarios/ambientes/${i.cenario}/compose.yaml`, "utf8")).toContain('labels: { mapa.variante: "${MAPA_VARIANTE:-}" }');
  }
  expect(new Set(incidentes.map((i) => i.id)).size).toBe(incidentes.length);
  expect(new Set(incidentes.map((i) => `${i.cenario} ${i.variante}`)).size).toBe(incidentes.length);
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
  const ids = ["a", "b", "c"], tres = ids.map((id) => ({ id, cenario: id }));
  const sorteado = (o: Parameters<typeof sortear>[1], azar: number, de = tres) => sortear(de, o, azar)?.id ?? null;
  it("prefere os não resolvidos, pula os que estão no ar e evita o último", () => {
    expect([0, 0.5, 0.99].map((x) => sorteado({ noAr: [], resolvidos: [] }, x))).toEqual(ids);
    expect(sorteado({ noAr: [], resolvidos: ["a", "c"] }, 0.99)).toBe("b");
    expect(sorteado({ noAr: ["b"], resolvidos: ["a", "c"] }, 0)).toBe("a");
    expect(sorteado({ noAr: [], resolvidos: ids, ultimo: "a" }, 0)).toBe("b");
    expect(sorteado({ noAr: ["a", "b"], resolvidos: [], ultimo: "c" }, 0)).toBe("c");
    expect(sorteado({ noAr: ids, resolvidos: [] }, 0)).toBeNull();
  });
  it("conta cada causa, mas não repete o ambiente, que está ocupado para todas", () => {
    const causas = [...tres, { id: "a.x", cenario: "a" }];
    expect(sorteado({ noAr: [], resolvidos: ids }, 0, causas)).toBe("a.x");
    expect(sorteado({ noAr: ["a"], resolvidos: ids }, 0, causas)).toBe("b");
    expect(sorteado({ noAr: [], resolvidos: ["a", "b"], ultimo: "a" }, 0.99, causas)).toBe("c");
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
