export const CABECALHO = "x-mapa-local";

/** Devolve o motivo da recusa. O cabeçalho próprio obriga outro site a pedir licença ao navegador, que aqui nunca é dada;
 *  o Host confere que o endereço é mesmo desta máquina, e não um domínio alheio apontado para ela (DNS rebinding). */
export function recusa(pedido: Request, ligada = process.env.MAPA_LOCAL === "1"): string | null {
  if (!ligada) return "desligada";
  const host = pedido.headers.get("host") ?? "";
  if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) return "host";
  const origem = pedido.headers.get("origin");
  if (origem !== null && origem !== `http://${host}`) return "origem";
  const site = pedido.headers.get("sec-fetch-site");
  if (site !== null && site !== "same-origin") return "origem";
  return pedido.headers.get(CABECALHO) === "1" ? null : "cabecalho";
}
