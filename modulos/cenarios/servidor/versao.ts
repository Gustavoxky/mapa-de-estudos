import pacote from "@/package.json";

const ULTIMA = "https://github.com/Gustavoxky/mapa-de-estudos/releases/latest";
const HORA = 3_600_000;
const numeros = (v: string) => /^(\d+)\.(\d+)\.(\d+)$/.exec(v)?.slice(1).map(Number);

export const atual = pacote.version;

/** Se `b` é mais nova que `a`. Qualquer coisa que não seja x.y.z não é. */
export function maisNova(a: string, b: string) {
  const [x, y] = [numeros(a), numeros(b)], i = x && y ? y.findIndex((n, j) => n !== x[j]) : -1;
  return i >= 0 && y![i]! > x![i]!;
}

/** O endereço "latest" do GitHub redireciona para a página da última versão: basta ler para onde, sem baixar nada. */
async function consultar(): Promise<string | null> {
  const r = await fetch(ULTIMA, { method: "HEAD", redirect: "manual", cache: "no-store", headers: { "user-agent": "mapa-de-estudos" }, signal: AbortSignal.timeout(5000) });
  return /\/releases\/tag\/v(\d+\.\d+\.\d+)$/.exec(r.headers.get("location") ?? "")?.[1] ?? null;
}

let guardada: { ate: number; valor: Promise<string | null> } | null = null;
/** A versão mais nova que esta, ou null. Uma falha é esquecida em uma hora. */
export async function nova(agora = Date.now()): Promise<string | null> {
  if (!guardada || agora >= guardada.ate) {
    const esta = { ate: agora + 12 * HORA, valor: consultar().catch(() => null).then((v) => { if (!v) esta.ate = agora + HORA; return v; }) };
    guardada = esta;
  }
  const v = await guardada.valor;
  return v && maisNova(atual, v) ? v : null;
}
export const esquecer = () => { guardada = null; };
