import { cenarios } from "@/modulos/cenarios/cenarios";
import { incidentes } from "@/modulos/cenarios/incidentes";
import { conferencias } from "@/modulos/cenarios/servidor/conferencias";
import { diagnosticar } from "@/modulos/cenarios/servidor/diagnostico";
import { compose, rodar, transmitir } from "@/modulos/cenarios/servidor/docker";
import { estadoDe, ocupados } from "@/modulos/cenarios/servidor/estado";
import { recusa } from "@/modulos/cenarios/servidor/guarda";
import { abrir, medida, usar } from "@/modulos/cenarios/servidor/terminal";
import { atual, nova } from "@/modulos/cenarios/servidor/versao";

const erro = (status: number, texto: string) => Response.json({ erro: texto }, { status });
const TAMANHO = 100_000;

async function lerCorpo(pedido: Request): Promise<Record<string, unknown>> {
  const texto = await pedido.text();
  if (texto.length > TAMANHO) return {};
  try {
    const corpo: unknown = JSON.parse(texto);
    return typeof corpo === "object" && corpo !== null ? corpo as Record<string, unknown> : {};
  } catch { return {}; }
}

/** Tudo o que o pedido escolhe é procurado em cenarios.ts; o que não está lá não existe. */
export async function responder(pedido: Request, [parte, id, acao, ...sobra]: string[]): Promise<Response> {
  const motivo = recusa(pedido);
  if (motivo) return motivo === "desligada" ? erro(404, "A API local está desligada.") : erro(403, "Pedido recusado.");
  const postar = pedido.method === "POST";
  if (sobra.length) return erro(404, "Não existe.");
  if (parte === "diagnostico" && !id && !postar) return Response.json(await diagnosticar());
  if (parte === "versao" && !acao && !postar) {
    if (!id) return Response.json({ atual });
    if (id === "nova") return Response.json({ nova: await nova() });
  }
  if (parte === "terminal" && id && !acao && postar) return usar(id, await lerCorpo(pedido));

  const cenario = parte === "cenarios" ? cenarios.find((c) => c.id === id) : undefined;
  if (!cenario) return erro(404, "Não existe.");
  if (!postar) {
    if (!acao) return Response.json(await estadoDe(cenario.id));
    if (acao === "logs") return transmitir(compose(cenario.id, "logs", "-f", "--tail", "200"), "parar");
    return erro(404, "Não existe.");
  }
  const corpo = await lerCorpo(pedido);
  if (acao === "subir" || acao === "apagar") {
    const variante = incidentes.find((i) => i.cenario === cenario.id && i.variante && i.variante === corpo.variante)?.variante;
    if (corpo.variante !== undefined && !variante) return erro(404, "Não existe.");
    if (ocupados.has(cenario.id)) return erro(409, "O cenário já está sendo criado ou apagado.");
    ocupados.add(cenario.id);
    const args = acao === "subir" ? ["up", "-d", "--wait", "--wait-timeout", "120"] : ["down", "-v", "--remove-orphans", "-t", "2"];
    return transmitir(compose(cenario.id, ...args), "continuar", () => ocupados.delete(cenario.id), variante);
  }
  if (acao === "acao") {
    const escolhida = cenario.acoes.find((a) => a.id === corpo.acao);
    if (!escolhida) return erro(404, "Não existe.");
    const r = await rodar(compose(cenario.id, ...escolhida.comando), 30_000);
    return r.codigo === 0 ? Response.json(await estadoDe(cenario.id)) : erro(500, r.erro.trim() || "O Docker não respondeu.");
  }
  if (acao === "conferir") {
    if (!Number.isInteger(corpo.etapa) || !cenario.etapas[corpo.etapa as number]) return erro(404, "Não existe.");
    return Response.json(await conferencias[cenario.id]!(cenario.id, corpo.etapa as number, await estadoDe(cenario.id)));
  }
  if (acao === "terminal") {
    const servico = cenario.servicos.find((s) => s.id === corpo.servico);
    return servico ? abrir(cenario.id, servico.id, medida(corpo.colunas, 80), medida(corpo.linhas, 24)) : erro(404, "Não existe.");
  }
  return erro(404, "Não existe.");
}
