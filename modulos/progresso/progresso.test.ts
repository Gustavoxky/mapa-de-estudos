import { describe, expect, it } from "vitest";
import { anotar, alternarAula, aulaFeita, cenarioFeito, cenariosVencidos, contar, diasParaVoltar, exercicioFeito, guardarCenario, guardarExercicio, guardarPlantao, guardarSemAjuda, juntar, lerProgresso, paraRevisar, proximaAula, responder, revisarCenario, vazio } from "@/modulos/progresso/progresso";

const AGORA = 1_800_000_000_000;
const DIA = 86_400_000;
const c = (id: string, aula: string) => ({ id, pergunta: "?", resposta: "!", aula: { id: aula, nome: aula } });
const cartoes = [c("a-1-1", "a-1"), c("a-1-2", "a-1"), c("a-2-1", "a-2")];

describe("aulas", () => {
  it("conclui, desfaz e não altera o estado recebido", () => {
    const feito = alternarAula(vazio, "a-1", AGORA);
    expect(aulaFeita(feito, "a-1")).toBe(true);
    expect(aulaFeita(vazio, "a-1")).toBe(false);
    expect(aulaFeita(alternarAula(feito, "a-1", AGORA + 1), "a-1")).toBe(false);
  });
});

describe("proximaAula", () => {
  const trilhas = [["a-1", "a-2", "a-3"], ["b-1", "b-2"]].map((ids) => ({ id: ids[0]![0]!, aulas: ids.map((id) => ({ id, nome: id })) }));
  const feitas = (...ids: string[]) => ids.reduce((p, id, i) => alternarAula(p, id, AGORA + i), vazio);
  const proxima = (...ids: string[]) => proximaAula(trilhas, feitas(...ids))?.aula.id;

  it("começa pela primeira", () => expect(proxima()).toBe("a-1"));
  it("segue a trilha da última aula concluída", () => {
    expect(proxima("a-1", "b-1")).toBe("b-2");
    expect(proxima("b-1", "a-1")).toBe("a-2");
  });
  it("volta às que foram puladas na trilha e depois às outras trilhas", () => {
    expect(proxima("a-3")).toBe("a-1");
    expect(proxima("b-1", "b-2")).toBe("a-1");
  });
  it("não sugere nada quando tudo foi concluído", () => {
    expect(proximaAula(trilhas, feitas("a-1", "a-2", "a-3", "b-1", "b-2"))).toBeNull();
  });
  it("ignora aulas desmarcadas", () => {
    expect(proximaAula(trilhas, alternarAula(feitas("b-1"), "b-1", AGORA + 9))?.aula.id).toBe("a-1");
  });
});

describe("revisão espaçada", () => {
  it("libera só os cartões de aulas concluídas", () => {
    expect(paraRevisar(cartoes, vazio, AGORA)).toEqual([]);
    const p = alternarAula(vazio, "a-1", AGORA);
    expect(paraRevisar(cartoes, p, AGORA).map((x) => x.id)).toEqual(["a-1-1", "a-1-2"]);
  });

  it("pode incluir todos, menos os que ainda não venceram", () => {
    const p = responder(vazio, "a-2-1", true, AGORA);
    expect(paraRevisar(cartoes, p, AGORA, true).map((x) => x.id)).toEqual(["a-1-1", "a-1-2"]);
  });

  it("aumenta o intervalo a cada acerto: 1, 3, 7, 16, 35 e fica em 35 dias", () => {
    let p = vazio, agora = AGORA;
    const dias = [];
    for (let i = 0; i < 6; i++) {
      p = responder(p, "a-1-1", true, agora);
      dias.push((p.cards["a-1-1"]!.due - agora) / DIA);
      agora = p.cards["a-1-1"]!.due;
    }
    expect(dias).toEqual([1, 3, 7, 16, 35, 35]);
  });

  it("volta em dez minutos e recomeça do início depois de um erro", () => {
    let p = responder(responder(vazio, "a-1-1", true, AGORA), "a-1-1", true, AGORA);
    p = responder(p, "a-1-1", false, AGORA);
    expect(p.cards["a-1-1"]!.due - AGORA).toBe(10 * 60_000);
    p = responder(p, "a-1-1", true, AGORA);
    expect(p.cards["a-1-1"]!.due - AGORA).toBe(DIA);
  });

  it("mostra o cartão no instante em que vence, mesmo se a aula foi desmarcada", () => {
    const p = responder(vazio, "a-1-1", true, AGORA);
    expect(paraRevisar(cartoes, p, AGORA + DIA - 1)).toEqual([]);
    expect(paraRevisar(cartoes, p, AGORA + DIA).map((x) => x.id)).toEqual(["a-1-1"]);
  });
});

describe("lerProgresso", () => {
  it("lê o formato que o site antigo já gravava", () => {
    const antigo = { done: { "a-1": { v: true, t: 1 } }, cards: { "a-1-1": { b: 2, due: 5, t: 1 } } };
    expect(lerProgresso(JSON.stringify(antigo))).toEqual(antigo);
  });

  it.each([null, "", "{", "null", "[]", "3", '{"done":7}', '{"cards":null}'])("devolve vazio para %j", (texto) => {
    expect(lerProgresso(texto)).toEqual(vazio);
  });

  it("descarta só as entradas estragadas", () => {
    const texto = '{"done":{"a":{"v":true,"t":1},"b":5},"cards":{"c":{"b":"x"},"d":{"b":1,"due":2,"t":3}}}';
    expect(lerProgresso(texto)).toEqual({ done: { a: { v: true, t: 1 } }, cards: { d: { b: 1, due: 2, t: 3 } } });
  });
});

describe("exercícios e cópias", () => {
  it("guarda o código e não desfaz um exercício resolvido", () => {
    let p = guardarExercicio(vazio, "e", "a", false, 1);
    expect(exercicioFeito(p, "e")).toBe(false);
    p = guardarExercicio(guardarExercicio(p, "e", "b", true, 2), "e", "c", false, 3);
    expect(p.ex!.e).toEqual({ v: true, codigo: "c", t: 3 });
    expect(lerProgresso(JSON.stringify(p))).toEqual(p);
  });

  it("junta duas cópias sem perder nada: vale o mais recente de cada item", () => {
    const aqui = guardarExercicio(alternarAula(alternarAula(vazio, "a", 5), "b", 1), "e", "novo", false, 9);
    const la = guardarExercicio(alternarAula(alternarAula(alternarAula(vazio, "b", 1), "b", 2), "c", 3), "e", "antigo", true, 4);
    const junto = juntar(aqui, la);
    expect([aulaFeita(junto, "a"), aulaFeita(junto, "b"), aulaFeita(junto, "c")]).toEqual([true, false, true]);
    expect(junto.ex!.e).toEqual({ v: true, codigo: "novo", t: 9 });
    expect(juntar(junto, la)).toEqual(junto);
    expect(contar(junto)).toEqual({ aulas: 2, cartoes: 0, exercicios: 1, cenarios: 0, plantoes: 0 });
  });

  it("um cenário só avança, e concluir exige todas as etapas da mesma subida", () => {
    const duas = guardarCenario(vazio, "c", 2, 3, 1);
    expect([cenarioFeito(duas, "c"), duas.cen!.c!.n]).toEqual([false, 2]);
    expect(guardarCenario(duas, "c", 1, 3, 2)).toBe(duas); // apagou e recomeçou
    const feito = guardarCenario(duas, "c", 3, 3, 3);
    expect(cenarioFeito(feito, "c")).toBe(true);
    expect(guardarCenario(feito, "c", 1, 3, 4)).toBe(feito);
    expect(cenarioFeito(guardarCenario(feito, "c", 4, 5, 5), "c")).toBe(true); // o cenário ganhou etapas
    expect(lerProgresso(JSON.stringify(feito))).toEqual(feito);
    expect(lerProgresso('{"cen":{"c":{"v":true},"d":7}}')).toEqual(vazio);
  });

  it("um cenário volta em 7, 21, 45 e 90 dias, conforme a ajuda usada", () => {
    const passos: [number | undefined, number][] = [[undefined, 7], [0, 21], [2, 21], [0, 45], [0, 90], [0, 90], [4, 7], [3, 7], [0, 21], [undefined, 7]];
    let p = guardarCenario(vazio, "c", 3, 3, AGORA), agora = AGORA;
    for (const [ajudas, dias] of passos) {
      p = revisarCenario(p, "c", 3, ajudas, agora);
      expect(diasParaVoltar(p, "c", agora)).toBe(dias);
      expect(revisarCenario(p, "c", 3, 0, agora + DIA)).toBe(p); // antes do prazo
      expect(cenariosVencidos(p, agora + dias * DIA - 1)).toEqual([]);
      agora += dias * DIA;
      expect(cenariosVencidos(p, agora)).toEqual(["c"]);
    }
    expect(lerProgresso(JSON.stringify(p))).toEqual(p);
  });
  it("quem concluiu antes da revisão existir recebe 7 dias, e quem não concluiu não recebe nada", () => {
    const p = guardarCenario(guardarCenario(guardarCenario(vazio, "velho", 3, 3, AGORA - 9 * DIA), "mais-velho", 3, 3, AGORA - 20 * DIA), "meio", 1, 3, AGORA - 90 * DIA);
    expect(cenariosVencidos(p, AGORA)).toEqual(["mais-velho", "velho"]);
    expect([diasParaVoltar(p, "velho", AGORA), diasParaVoltar(p, "meio", AGORA)]).toEqual([0, null]);
    expect(revisarCenario(p, "meio", 3, 0, AGORA)).toBe(p);
    const feito = revisarCenario(p, "velho", 3, 0, AGORA);
    for (const junto of [juntar(p, feito), juntar(feito, p)]) expect(junto.cen!.velho).toEqual(feito.cen!.velho);
    expect(lerProgresso('{"cen":{"c":{"v":true,"n":3,"t":1,"rev":{"b":"x"}}}}').cen).toEqual({ c: { v: true, n: 3, t: 1 } });
  });

  it("guarda cada tentativa uma vez, as mais novas, e descarta as estragadas", () => {
    const x = (t: number, id = "c") => ({ id, tipo: "cenario" as const, t, ok: true, seg: 60, ajudas: 1 });
    const um = anotar(anotar(vazio, x(2)), x(1)), dois = anotar(um, { id: "c", tipo: "plantao", t: 3, ok: false });
    expect(um.hist!.map((h) => h.t)).toEqual([1, 2]);
    expect(juntar(um, dois).hist).toEqual(dois.hist);
    expect(juntar(dois, vazio).hist).toEqual(dois.hist);
    expect(lerProgresso(JSON.stringify(dois))).toEqual(dois);
    expect(lerProgresso(JSON.stringify({ hist: [x(1), null, 3, { id: "c", tipo: "x", t: 1, ok: true }, { ...x(2), seg: "9" }] })).hist).toEqual([x(1)]);
    const muitas = Array.from({ length: 1005 }, (_, i) => x(i)).reduce((p, h) => ({ ...p, hist: [...(p.hist ?? []), h] }), vazio as ReturnType<typeof anotar>);
    expect([anotar(muitas, x(2000)).hist!.length, anotar(muitas, x(2000)).hist![0]!.t]).toEqual([1000, 6]);
  });

  it("sem ajuda, guarda o melhor: menos ajudas e, no empate, menos tempo", () => {
    const s = (p: typeof vazio) => p.cen!.c!.s, feito = guardarCenario(vazio, "c", 3, 3, 1);
    expect(guardarSemAjuda(guardarCenario(vazio, "c", 2, 3, 1), "c", { ajudas: 0, seg: 9 }).cen!.c!.s).toBeUndefined();
    const um = guardarSemAjuda(feito, "c", { ajudas: 2, seg: 600 });
    expect(guardarSemAjuda(um, "c", { ajudas: 3, seg: 10 })).toBe(um);
    expect(guardarSemAjuda(um, "c", { ajudas: 2, seg: 700 })).toBe(um);
    const dois = guardarSemAjuda(um, "c", { ajudas: 0, seg: 900 });
    expect(s(dois)).toEqual({ ajudas: 0, seg: 900 });
    expect(s(guardarCenario(dois, "c", 4, 4, 2))).toEqual({ ajudas: 0, seg: 900 });
    for (const junto of [juntar(um, dois), juntar(dois, um), juntar(dois, feito), juntar(feito, dois)]) expect(s(junto)).toEqual({ ajudas: 0, seg: 900 });
    expect(lerProgresso(JSON.stringify(dois))).toEqual(dois);
    expect(lerProgresso('{"cen":{"c":{"v":true,"n":3,"t":1,"s":{"ajudas":"x"}}}}').cen).toEqual({ c: { v: true, n: 3, t: 1 } });
  });

  it("plantão: guarda o relatório mais novo, e um estragado não leva o resto", () => {
    const r = (t: number) => ({ causa: "a", impacto: "b", evitar: "c", faltou: ["x"], de: 6, t });
    const um = guardarPlantao(vazio, "c", { v: true, seg: 90, t: 1, r: r(1) }), dois = guardarPlantao(um, "c", { v: true, seg: 95, t: 2, r: r(2) });
    expect(dois.pla!.c).toEqual({ v: true, seg: 90, t: 2, r: r(2) });
    expect(guardarPlantao(dois, "c", { v: false, seg: 5, t: 3 }).pla!.c!.r).toEqual(r(2));
    for (const junto of [juntar(um, dois), juntar(dois, um)]) expect(junto.pla!.c!.r).toEqual(r(2));
    expect(lerProgresso(JSON.stringify(dois))).toEqual(dois);
    expect(lerProgresso(JSON.stringify({ pla: { c: { v: true, seg: 9, t: 1, r: { causa: 3 } } } })).pla!.c).toEqual({ v: true, seg: 9, t: 1 });
  });
  it("plantão: resolvido continua resolvido, com o menor tempo", () => {
    const um = guardarPlantao(vazio, "c", { v: false, seg: 10, t: 1 }), dois = guardarPlantao(um, "c", { v: true, seg: 90, t: 2 });
    expect(um.pla!.c).toEqual({ v: false, seg: 10, t: 1 });
    expect(dois.pla!.c).toEqual({ v: true, seg: 90, t: 2 });
    expect(guardarPlantao(dois, "c", { v: false, seg: 5, t: 3 }).pla!.c).toEqual({ v: true, seg: 90, t: 3 });
    expect(guardarPlantao(dois, "c", { v: true, seg: 50, t: 3 }).pla!.c).toEqual({ v: true, seg: 50, t: 3 });
    for (const junto of [juntar(um, dois), juntar(dois, um), juntar(vazio, dois), juntar(dois, vazio)]) expect(junto.pla!.c).toEqual({ v: true, seg: 90, t: 2 });
    expect(juntar(vazio, vazio)).toEqual(vazio);
    expect(lerProgresso(JSON.stringify(dois))).toEqual(dois);
  });

  it("junta cenários sem desfazer um concluído", () => {
    const feito = guardarCenario(vazio, "c", 3, 3, 1), outro = guardarCenario(guardarCenario(vazio, "c", 1, 3, 9), "d", 2, 4, 9);
    for (const junto of [juntar(feito, outro), juntar(outro, feito)]) {
      expect(junto.cen).toEqual({ c: { v: true, n: 3, t: 9 }, d: { v: false, n: 2, t: 9 } });
      expect(contar(junto).cenarios).toBe(1);
    }
    expect(juntar(feito, vazio)).toEqual(feito); // cópia de uma versão sem cenários
  });
});
