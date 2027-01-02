import type { Cartao, Cor } from "@/modulos/aulas/conteudo";

/** O melhor resultado no modo sem ajuda: quantas ajudas foram pedidas e em quantos segundos. */
export type SemAjuda = { ajudas: number; seg: number };
/** O que a pessoa escreveu depois de um plantão, quais pontos da referência faltaram e de quantos. */
export type Relatorio = { causa: string; impacto: string; evitar: string; faltou: string[]; de: number; t: number };
/** Um cenário concluído ou um plantão encerrado. Sem `ajudas`, as pistas e os comandos estavam à mostra. */
export type Tentativa = { id: string; tipo: "cenario" | "plantao"; t: number; ok: boolean; seg?: number; ajudas?: number };
/** b = nível, due = vencimento, t = quando mudou. */
export type Volta = { b: number; due: number; t: number };
/** v = já foi resolvido, seg = o menor tempo entre os resolvidos, t = a última vez, r = o último relatório. */
export type Plantao = { v: boolean; seg: number; t: number; r?: Relatorio };
/** O que a pessoa respondeu a uma pergunta de cenário, se já viu a referência e se julgou que chegou ao essencial. */
export type Pergunta = { texto: string; visto: boolean; chegou?: boolean; t: number };
/** Um comentário em uma linha de um PR. */
export type Comentario = { peso: string; texto: string };
/** v = já foi enviada alguma vez, achou = os achados da referência que a pessoa apontou, de = quantos havia. Sem `decisao`, a revisão está aberta. */
export type RevisaoDePr = { v: boolean; comentarios: Record<string, Comentario>; decisao?: string; achou: string[]; de: number; t: number };
/** Mesmo formato que o site antigo gravava: v = concluída, t = quando mudou, b = nível, due = vencimento.
 *  `ex` guarda os exercícios: o código escrito e se ele já passou nos testes alguma vez.
 *  `pla` guarda os incidentes do plantão.
 *  `pen` guarda as perguntas dos cenários; as que voltam para a revisão ficam em `cards`, com o mesmo id.
 *  `cen` guarda os cenários: quantas etapas já passaram em uma mesma subida, se alguma vez passaram todas e, em `rev`, quando refazer. */
export type Progresso = {
  done: Record<string, { v: boolean; t: number }>;
  cards: Record<string, { b: number; due: number; t: number }>;
  ex?: Record<string, { v: boolean; codigo: string; t: number }>;
  cen?: Record<string, { v: boolean; n: number; t: number; s?: SemAjuda; rev?: Volta }>;
  pla?: Record<string, Plantao>;
  pen?: Record<string, Pergunta>;
  prs?: Record<string, RevisaoDePr>;
  /** Da mais antiga à mais nova. */ hist?: Tentativa[];
};
/** Com `cenario`, `aula` é o cenário da pergunta. */
export type CartaoDeAula = Cartao & { cenario?: boolean; aula: { id: string; nome: string; cor: Cor } };

export const vazio: Progresso = { done: {}, cards: {} };

const DIA = 86_400_000;
const DEZ_MINUTOS = 600_000;
const INTERVALOS = [1, 3, 7, 16, 35];
/** Um cenário toma meia hora, e não segundos: volta bem mais espaçado que um cartão. */
const INTERVALOS_CENARIO = [7, 21, 45, 90];

export const aulaFeita = (p: Progresso, aula: string) => p.done[aula]?.v === true;

export function alternarAula(p: Progresso, aula: string, agora: number): Progresso {
  return { ...p, done: { ...p.done, [aula]: { v: !aulaFeita(p, aula), t: agora } } };
}

/** Em quanto tempo o cartão volta, conforme a resposta. */
export function intervalo(p: Progresso, cartao: string, acertou: boolean): number {
  return acertou ? INTERVALOS[Math.min(p.cards[cartao]?.b ?? 0, INTERVALOS.length - 1)]! * DIA : DEZ_MINUTOS;
}

export function responder(p: Progresso, cartao: string, acertou: boolean, agora: number): Progresso {
  const b = acertou ? Math.min((p.cards[cartao]?.b ?? 0) + 1, INTERVALOS.length) : 0;
  const due = agora + intervalo(p, cartao, acertou);
  return { ...p, cards: { ...p.cards, [cartao]: { b, due, t: agora } } };
}

export function paraRevisar<C extends { id: string; cenario?: boolean; aula: { id: string } }>(
  cartoes: C[], p: Progresso, agora: number, todos = false,
): C[] {
  return cartoes.filter((c) => {
    const visto = p.cards[c.id];
    return visto ? visto.due <= agora : !c.cenario && (todos || aulaFeita(p, c.aula.id));
  });
}

/** As perguntas de cenário que já é hora de rever. Só entra na revisão a que faltou o essencial. */
export const perguntasVencidas = (p: Progresso, agora: number) => Object.keys(p.cards).filter((id) => id.startsWith("pensar:") && p.cards[id]!.due <= agora);

/** Guarda o texto. Voltar a responder desfaz o julgamento, mas não tira a pergunta da revisão. */
export const guardarPergunta = (p: Progresso, id: string, texto: string, visto: boolean, agora: number): Progresso =>
  ({ ...p, pen: { ...p.pen, [id]: { texto, visto, t: agora } } });

/** Quem chegou ao essencial de primeira não ganha mais um cartão; quem não chegou revê no dia seguinte. */
export function julgarPergunta(p: Progresso, id: string, chegou: boolean, agora: number): Progresso {
  const antes = p.pen?.[id];
  if (!antes) return p;
  const q = { ...p, pen: { ...p.pen, [id]: { ...antes, chegou, t: agora } } };
  if (!chegou) return { ...q, cards: { ...p.cards, [id]: { b: 0, due: agora + DIA, t: agora } } };
  return p.cards[id] ? responder(q, id, true, agora) : q;
}

/** Muda só os campos recebidos da revisão de um PR. */
export function mudarPr(p: Progresso, id: string, novo: Partial<Omit<RevisaoDePr, "t">>, agora: number): Progresso {
  return { ...p, prs: { ...p.prs, [id]: { v: false, comentarios: {}, achou: [], de: 0, ...p.prs?.[id], ...novo, t: agora } } };
}

/** Segue a trilha da última aula concluída; depois, a primeira que faltar em qualquer trilha. */
export function proximaAula<T extends { aulas: { id: string }[] }>(
  trilhas: T[], p: Progresso,
): { trilha: T; aula: T["aulas"][number] } | null {
  let atual: T | undefined, ultima = -1, quando = -Infinity;
  for (const t of trilhas) {
    t.aulas.forEach((a, i) => {
      const d = p.done[a.id];
      if (d?.v && d.t > quando) [atual, ultima, quando] = [t, i, d.t];
    });
  }
  const falta = (a: { id: string }) => !aulaFeita(p, a.id);
  for (const trilha of atual ? [atual, ...trilhas] : trilhas) {
    const aula = (trilha === atual ? trilha.aulas.slice(ultima + 1).find(falta) : undefined) ?? trilha.aulas.find(falta);
    if (aula) return { trilha, aula };
  }
  return null;
}

function validos<T>(valor: unknown, campos: Record<string, string>): Record<string, T> {
  if (typeof valor !== "object" || valor === null) return {};
  return Object.fromEntries(
    Object.entries(valor).filter(([, v]) =>
      Object.entries(campos).every(([campo, tipo]) => typeof (v as Record<string, unknown> | null)?.[campo] === tipo)),
  ) as Record<string, T>;
}

const GUARDAR = 1000;
/** Junta listas sem repetir tentativas e fica com as mais novas. */
const unir = (...listas: (Tentativa[] | undefined)[]) =>
  [...new Map(listas.flatMap((l) => l ?? []).map((x) => [`${x.tipo} ${x.id} ${x.t}`, x])).values()].sort((a, b) => a.t - b.t).slice(-GUARDAR);
export const anotar = (p: Progresso, x: Tentativa): Progresso => ({ ...p, hist: unir(p.hist, [x]) });
const numeroOuNada = (x: unknown) => x === undefined || typeof x === "number";
const tentativaInteira = (x?: Partial<Tentativa> | null) => typeof x?.id === "string" && (x.tipo === "cenario" || x.tipo === "plantao") && typeof x.t === "number" && typeof x.ok === "boolean" && numeroOuNada(x.seg) && numeroOuNada(x.ajudas);

const relatorioInteiro = (r?: Partial<Relatorio>) =>
  [r?.causa, r?.impacto, r?.evitar].every((x) => typeof x === "string") && typeof r!.de === "number" && typeof r!.t === "number" && Array.isArray(r!.faltou) && r!.faltou.every((x) => typeof x === "string");

const prInteiro = (x: RevisaoDePr) => Array.isArray(x.achou) && x.achou.every((a) => typeof a === "string") && ["undefined", "string"].includes(typeof x.decisao)
  && Object.keys(validos(x.comentarios, { peso: "string", texto: "string" })).length === Object.keys(x.comentarios ?? {}).length;

/** O navegador pode devolver qualquer coisa: aproveita o que estiver íntegro. */
export function lerProgresso(texto: string | null): Progresso {
  try {
    const bruto = JSON.parse(texto ?? "null");
    const ex = validos<NonNullable<Progresso["ex"]>[string]>(bruto?.ex, { v: "boolean", codigo: "string", t: "number" });
    const cen = validos<NonNullable<Progresso["cen"]>[string]>(bruto?.cen, { v: "boolean", n: "number", t: "number" });
    const pla = validos<Plantao>(bruto?.pla, { v: "boolean", seg: "number", t: "number" });
    const prs = Object.fromEntries(Object.entries(validos<RevisaoDePr>(bruto?.prs, { v: "boolean", comentarios: "object", de: "number", t: "number" })).filter(([, x]) => x.comentarios && prInteiro(x)));
    const pen = validos<Pergunta>(bruto?.pen, { texto: "string", visto: "boolean", t: "number" });
    for (const x of Object.values(pen)) if (typeof x.chegou !== "boolean") delete x.chegou;
    for (const c of Object.values(cen)) if (![c.rev?.b, c.rev?.due, c.rev?.t].every((x) => typeof x === "number")) delete c.rev;
    for (const c of Object.values(cen)) if (typeof c.s?.ajudas !== "number" || typeof c.s.seg !== "number") delete c.s;
    const hist: Tentativa[] = Array.isArray(bruto?.hist) ? bruto.hist.filter(tentativaInteira) : [];
    for (const x of Object.values(pla)) if (!relatorioInteiro(x.r)) delete x.r;
    return {
      ...(Object.keys(ex).length && { ex }),
      ...(Object.keys(cen).length && { cen }),
      ...(Object.keys(pla).length && { pla }),
      ...(Object.keys(pen).length && { pen }),
      ...(Object.keys(prs).length && { prs }),
      ...(hist.length && { hist }),
      done: validos(bruto?.done, { v: "boolean", t: "number" }),
      cards: validos(bruto?.cards, { b: "number", due: "number", t: "number" }),
    };
  } catch {
    return vazio;
  }
}

export const exercicioFeito = (p: Progresso, id: string) => p.ex?.[id]?.v === true;

/** Um exercício resolvido continua resolvido, mesmo que o código mude depois. */
export function guardarExercicio(p: Progresso, id: string, codigo: string, passou: boolean, agora: number): Progresso {
  return { ...p, ex: { ...p.ex, [id]: { v: passou || exercicioFeito(p, id), codigo, t: agora } } };
}

export const cenarioFeito = (p: Progresso, id: string) => p.cen?.[id]?.v === true;

/** Só avança: um cenário concluído continua concluído, mesmo que as máquinas sejam apagadas. */
export function guardarCenario(p: Progresso, id: string, etapas: number, total: number, agora: number): Progresso {
  const antes = p.cen?.[id];
  if (antes && etapas <= antes.n) return p;
  return { ...p, cen: { ...p.cen, [id]: { ...antes, v: cenarioFeito(p, id) || etapas >= total, n: etapas, t: agora } } };
}

/** Quem concluiu antes de existir a revisão recebe o primeiro intervalo, contado da conclusão. */
function voltaDe(p: Progresso, id: string): Volta | undefined {
  const c = p.cen?.[id];
  return c?.v ? c.rev ?? { b: 0, due: c.t + INTERVALOS_CENARIO[0]! * DIA, t: c.t } : undefined;
}

/** Os cenários que já é hora de refazer, do mais atrasado ao menos. */
export const cenariosVencidos = (p: Progresso, agora: number) =>
  Object.keys(p.cen ?? {}).map((id) => ({ id, due: voltaDe(p, id)?.due ?? Infinity })).filter((c) => c.due <= agora).sort((a, b) => a.due - b.due).map((c) => c.id);

/** Em quantos dias o cenário volta; 0 se já venceu, null se ainda não foi concluído. */
export function diasParaVoltar(p: Progresso, id: string, agora: number): number | null {
  const volta = voltaDe(p, id);
  return volta ? Math.max(0, Math.ceil((volta.due - agora) / DIA)) : null;
}

/** Todas as etapas passaram em uma subida. `ajudas` falta quando as pistas e os comandos estavam à mostra. Antes do prazo, nada muda. */
export function revisarCenario(p: Progresso, id: string, etapas: number, ajudas: number | undefined, agora: number): Progresso {
  const c = p.cen?.[id];
  if (!c?.v || (c.rev && c.rev.due > agora)) return p;
  const antes = c.rev?.b ?? 0, b = ajudas === undefined || ajudas > etapas ? 0 : ajudas === 0 ? Math.min(antes + 1, INTERVALOS_CENARIO.length - 1) : antes;
  return { ...p, cen: { ...p.cen, [id]: { ...c, rev: { b, due: agora + INTERVALOS_CENARIO[b]! * DIA, t: agora } } } };
}

function melhor(a?: SemAjuda, b?: SemAjuda) {
  if (!a || !b) return a ?? b;
  return b.ajudas < a.ajudas || (b.ajudas === a.ajudas && b.seg < a.seg) ? b : a;
}

/** Guarda o resultado de um cenário já concluído, se for o melhor. */
export function guardarSemAjuda(p: Progresso, id: string, s: SemAjuda): Progresso {
  const c = p.cen?.[id];
  return !c?.v || melhor(c.s, s) === c.s ? p : { ...p, cen: { ...p.cen, [id]: { ...c, s } } };
}

/** Serve para um plantão que acabou e para o que veio de uma cópia: resolvido continua resolvido, com o menor tempo e o relatório mais novo. */
export function guardarPlantao(p: Progresso, id: string, novo: Plantao): Progresso {
  const antes = p.pla?.[id], certos = [antes, novo].filter((x) => x?.v).map((x) => x!.seg);
  const r = antes?.r && (!novo.r || antes.r.t > novo.r.t) ? antes.r : novo.r;
  return { ...p, pla: { ...p.pla, [id]: { v: certos.length > 0, seg: certos.length ? Math.min(...certos) : novo.seg, t: Math.max(antes?.t ?? 0, novo.t), ...(r && { r }) } } };
}

function maisNovos<T extends { t: number }>(a: Record<string, T> = {}, b: Record<string, T> = {}): Record<string, T> {
  return { ...a, ...Object.fromEntries(Object.entries(b).filter(([id, x]) => !(id in a) || x.t > a[id]!.t)) };
}

const maisNova = (a?: Volta, b?: Volta) => (a && (!b || a.t >= b.t) ? a : b);

/** Junta duas cópias: em cada item vale a mudança mais recente. */
export function juntar(a: Progresso, b: Progresso): Progresso {
  const ex = Object.fromEntries(Object.entries(maisNovos(a.ex, b.ex)).map(([id, x]) =>
    [id, { ...x, v: exercicioFeito(a, id) || exercicioFeito(b, id) }]));
  const cen = Object.fromEntries(Object.entries(maisNovos(a.cen, b.cen)).map(([id, x]) => [id, { ...x, s: melhor(a.cen?.[id]?.s, b.cen?.[id]?.s), rev: maisNova(a.cen?.[id]?.rev, b.cen?.[id]?.rev) }] as const).map(([id, { s, rev, ...x }]) =>
    [id, { ...x, ...(s && { s }), ...(rev && { rev }), v: cenarioFeito(a, id) || cenarioFeito(b, id), n: Math.max(a.cen?.[id]?.n ?? 0, b.cen?.[id]?.n ?? 0) }]));
  const { pla } = Object.entries(b.pla ?? {}).reduce((p, [id, x]) => guardarPlantao(p, id, x), a), hist = unir(a.hist, b.hist), pen = maisNovos(a.pen, b.pen);
  const prs = Object.fromEntries(Object.entries(maisNovos(a.prs, b.prs)).map(([id, x]) => [id, { ...x, v: !!a.prs?.[id]?.v || !!b.prs?.[id]?.v }]));
  return { ...(Object.keys(ex).length && { ex }), ...(Object.keys(cen).length && { cen }), ...(pla && { pla }), ...(Object.keys(pen).length && { pen }), ...(Object.keys(prs).length && { prs }), ...(hist.length && { hist }), done: maisNovos(a.done, b.done), cards: maisNovos(a.cards, b.cards) };
}

export const contar = (p: Progresso) => ({
  aulas: Object.values(p.done).filter((x) => x.v).length,
  cartoes: Object.keys(p.cards).length,
  exercicios: Object.values(p.ex ?? {}).filter((x) => x.v).length,
  cenarios: Object.values(p.cen ?? {}).filter((x) => x.v).length,
  plantoes: Object.values(p.pla ?? {}).filter((x) => x.v).length,
});
