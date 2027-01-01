export type Resposta = { passou: boolean; texto: string };
export const sim = (texto: string): Resposta => ({ passou: true, texto });
export const nao = (texto: string): Resposta => ({ passou: false, texto });

/** O último resultado que a loja anotou ("hora ok" ou "hora erro") e a hora atual, em duas linhas. */
export function lerLoja(texto: string): Loja {
  const m = /^(\d+) (ok|erro)\n(\d+)/.exec(texto);
  return !m ? "sem-dados" : m[2] === "ok" && Number(m[3]) - Number(m[1]) <= 3 ? "atende" : "parada";
}
export type Loja = "atende" | "parada" | "sem-dados";
export const LER_LOJA = ["bash", "-c", "tail -n1 /loja/eventos; date +%s"];
