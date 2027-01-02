import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { trilhas } from "@/modulos/aulas/conteudo";
import { colorir, converter } from "@/modulos/aulas/markdown";

export const pesos = ["impede", "sugestão", "curiosidade"] as const;
export type Peso = (typeof pesos)[number];
export type Decisao = "aprovar" | "mudancas";
/** `antes` e `depois` são os números da linha em cada lado; `html` é o código já colorido. */
export type Linha = { id: string; tipo: " " | "+" | "-"; antes?: number; depois?: number; html: string };
/** `pulo` marca o começo de um trecho que não continua o anterior. */
export type Arquivo = { caminho: string; linhas: (Linha & { pulo?: boolean })[] };
export type Achado = { nome: string; linha: string; onde: string; html: string; peso?: Peso };
export type Pr = {
  id: string; nome: string; minutos: number; decisao: Decisao; aulas: { id: string; nome: string }[];
  descricao: string; arquivos: Arquivo[]; /** Com peso. */ achados: Achado[]; /** Parecem erros e não são. */ iscas: Achado[];
};

const LINGUAGEM: Record<string, string> = { py: "python", sql: "sql", ts: "typescript", go: "go" };

function lerArquivo(caminho: string, diff: string, n: number): { arquivo: Arquivo; textos: [string, string, string][] } {
  const linhas: Arquivo["linhas"] = [], brutas: string[] = [], textos: [string, string, string][] = [];
  let antes = 0, depois = 0, faltaAntes = 0, faltaDepois = 0, pulo = false;
  const fechar = () => { if (faltaAntes || faltaDepois) throw new Error(`${caminho}: o bloco não tem as linhas que anuncia`); };
  for (const bruta of diff.split("\n")) {
    const bloco = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(bruta);
    if (bloco) {
      fechar();
      [antes, faltaAntes, depois, faltaDepois] = [+bloco[1]!, +(bloco[2] ?? 1), +bloco[3]!, +(bloco[4] ?? 1)];
      pulo = linhas.length > 0;
      continue;
    }
    const tipo = (bruta[0] ?? " ") as Linha["tipo"], texto = bruta.slice(1), id = `${n}:${linhas.length}`;
    if (!" +-".includes(tipo)) throw new Error(`${caminho}: linha sem marca: ${bruta}`);
    linhas.push({ id, tipo, html: "", ...(tipo !== "+" && { antes: antes++ }), ...(tipo !== "-" && { depois: depois++ }), ...(pulo && { pulo }) });
    if (tipo !== "+") faltaAntes--;
    if (tipo !== "-") faltaDepois--;
    pulo = false;
    brutas.push(texto);
    if (tipo !== "-") textos.push([id, texto, `${caminho}, linha ${depois - 1}`]);
  }
  fechar();
  colorir(brutas.join("\n"), LINGUAGEM[caminho.split(".").pop()!] ?? "").forEach((html, i) => { linhas[i]!.html = html; });
  return { arquivo: { caminho, linhas }, textos };
}

export function lerPr(id: string, markdown: string): Pr {
  const campo = (nome: string) => new RegExp(`^${nome}: (.+)$`, "m").exec(markdown)?.[1] ?? "";
  const nome = /^# (.+)$/m.exec(markdown)?.[1], decisao = campo("decisao") as Decisao, minutos = Number(campo("minutos"));
  if (!nome || !minutos || !["aprovar", "mudancas"].includes(decisao)) throw new Error(`${id}: cabeçalho incompleto`);
  const aulas = campo("aulas").split(", ").map((a) => {
    const aula = trilhas.flatMap((t) => t.aulas).find((x) => x.id === a);
    if (!aula) throw new Error(`${id}: a aula ${a} não existe`);
    return { id: aula.id, nome: aula.nome };
  });
  const lidos = [...markdown.matchAll(/^```diff (\S+)\n([\s\S]*?)\n```$/gm)].map((m, n) => lerArquivo(m[1]!, m[2]!, n)), textos = lidos.flatMap((l) => l.textos);
  const [comeco = "", resto = ""] = markdown.split(/^## Achados$/m), [achados = "", iscas = ""] = resto.split(/^## Iscas$/m);
  const itens = (texto: string) => texto.split(/^### /m).slice(1).map((parte): Achado => {
    const [, titulo, trecho, corpo] = /^(.+)\n> (.+)\n\n([\s\S]+)$/.exec(parte) ?? [];
    const certas = textos.filter(([, t]) => trecho && t.includes(trecho));
    if (certas.length !== 1) throw new Error(`${id}: o trecho de "${titulo}" aparece ${certas.length} vezes`);
    return { nome: titulo!, linha: certas[0]![0], onde: certas[0]![2], html: converter(corpo!).html };
  });
  return {
    id, nome, minutos, decisao, aulas, arquivos: lidos.map((l) => l.arquivo), iscas: itens(iscas),
    descricao: converter(comeco.slice(comeco.indexOf(`decisao: ${decisao}`) + `decisao: ${decisao}`.length, comeco.indexOf("```diff"))).html,
    achados: itens(achados).map((a) => {
      const [, peso, nome] = /^(\S+): (.+)$/.exec(a.nome) ?? [];
      if (!pesos.includes(peso as Peso)) throw new Error(`${id}: achado sem peso: ${a.nome}`);
      return { ...a, peso: peso as Peso, nome: nome! };
    }),
  };
}

const PASTA = join(process.cwd(), "conteudo", "prs");
export const prs = readdirSync(PASTA).filter((f) => f.endsWith(".md")).sort().map((f) => lerPr(f.slice(0, -3), readFileSync(join(PASTA, f), "utf8")));
export const resumir = ({ id, nome, minutos, arquivos }: Pr) => ({ id, nome, minutos, linhas: arquivos.reduce((n, a) => n + a.linhas.filter((l) => l.tipo !== " ").length, 0) });
