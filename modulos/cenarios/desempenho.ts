import type { Cor } from "@/modulos/aulas/conteudo";
import { cenarioFeito, cenariosVencidos, type Progresso, type Tentativa } from "@/modulos/progresso/progresso";

export type Assunto = { nome: string; cor: Cor; cenarios: { id: string; nome: string; minutos: number; etapas: number }[] };
export type Sugestao = { assunto: Assunto; cenario: Assunto["cenarios"][number]; motivo: string };

const RECENTES = 4;

/** As tentativas de um assunto, da mais antiga à mais nova. */
export const tentativasDe = (p: Progresso, assunto: Assunto) =>
  (p.hist ?? []).filter((x) => assunto.cenarios.some((c) => c.id === x.id)).sort((a, b) => a.t - b.t);

/** Quanto faltou autonomia, de 0 a 1: nenhuma ajuda é 0; tudo à mostra, uma ajuda por etapa ou desistir é 1. */
export function dependencia(x: Tentativa, etapas: number) {
  if (x.tipo === "plantao") return x.ok ? 0 : 1;
  return x.ajudas === undefined ? 1 : Math.min(1, x.ajudas / etapas);
}

/** O que treinar e por quê. null quando não há dados ou nada se destaca. */
export function sugerir(assuntos: Assunto[], p: Progresso, agora: number): Sugestao | null {
  const contas = assuntos.map((assunto) => {
    const ultimas = tentativasDe(p, assunto).slice(-RECENTES).map((x) => dependencia(x, assunto.cenarios.find((c) => c.id === x.id)!.etapas));
    return { assunto, n: ultimas.length, comAjuda: ultimas.filter((d) => d > 0).length, media: ultimas.reduce((a, b) => a + b, 0) / (ultimas.length || 1) };
  });
  const fraco = contas.filter((c) => c.n >= 2 && c.media > 0.5).sort((a, b) => b.media - a.media)[0];
  const novo = (p.hist?.length ?? 0) >= 3 ? contas.find((c) => c.n === 0 && !c.assunto.cenarios.some((x) => p.cen?.[x.id])) : undefined;
  const escolhido = fraco ?? novo;
  if (!escolhido) return null;
  const { assunto, n, comAjuda } = escolhido, vencidos = cenariosVencidos(p, agora);
  const ultima = (id: string) => Math.max(0, ...(p.hist ?? []).filter((x) => x.id === id).map((x) => x.t));
  const cenario = assunto.cenarios.find((c) => c.id === vencidos.find((v) => assunto.cenarios.some((x) => x.id === v)))
    ?? assunto.cenarios.find((c) => !cenarioFeito(p, c.id)) ?? [...assunto.cenarios].sort((a, b) => ultima(a.id) - ultima(b.id))[0]!;
  return { assunto, cenario, motivo: fraco ? `Você usou ajuda ou desistiu em ${comAjuda} das últimas ${n} vezes.` : "Você ainda não praticou este assunto." };
}
