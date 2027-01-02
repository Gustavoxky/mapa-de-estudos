import type { CartaoDeAula } from "@/modulos/progresso/progresso";
import { grupos } from "@/modulos/cenarios/cenarios";
import { banco } from "@/modulos/cenarios/respostas/banco";
import { carga } from "@/modulos/cenarios/respostas/carga";
import { filas } from "@/modulos/cenarios/respostas/filas";
import { ia } from "@/modulos/cenarios/respostas/ia";
import { seguranca } from "@/modulos/cenarios/respostas/seguranca";

/** `pontos` é o essencial; `depende` diz quando a conclusão muda. Não pode entregar a solução das etapas seguintes. */
export type Referencia = { pontos: string[]; depende: string };
export const idDaPergunta = (cenario: string, etapa: number) => `pensar:${cenario}:${etapa}`;

/** As referências de cada cenário, na ordem das etapas. */
export const respostas: Record<string, Referencia[]> = { ...banco, ...filas, ...carga, ...ia, ...seguranca };

/** As perguntas com referência, no formato da revisão. */
export const cartoesDePensar: CartaoDeAula[] = grupos.flatMap(({ cor, cenarios }) => cenarios.flatMap((c) => (respostas[c.id] ?? []).map((r, i) => ({
  id: idDaPergunta(c.id, i), pergunta: c.etapas[i]!.pensar, resposta: [...r.pontos.map((p) => `• ${p}`), `Depende: ${r.depende}`].join("\n"), cenario: true, aula: { id: c.id, nome: c.nome, cor },
}))));
