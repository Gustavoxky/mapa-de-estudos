import { executar, type Fim, type Linguagem } from "@/lib/sandbox";

export type Resultado = Fim | "passou" | "falhou";
type Prova = { linguagem: Linguagem; solucao: string; testes: string; verificar: string };
type Escrever = (texto: string) => void;

/** Roda depois do código da pessoa, no mesmo lugar: assim os erros dela mantêm o número da linha. */
const CORRETOR = `
def _conferir(casos, g):
    certos = 0
    for chamada, esperado in casos:
        quer = eval(esperado, g)
        quer_erro = isinstance(quer, type) and issubclass(quer, BaseException)
        try:
            veio = eval(chamada, g)
            passou, obtido = not quer_erro and veio == quer and isinstance(veio, bool) == isinstance(quer, bool), repr(veio)
        except Exception as e:
            passou, obtido = quer_erro and isinstance(e, quer), f"{type(e).__name__}: {e}"
        certos += passou
        print("✓" if passou else "✗", chamada)
        if not passou:
            print("    esperado:", f"o erro {quer.__name__}" if quer_erro else repr(quer))
            print("    obtido:  ", obtido if len(obtido) < 300 else obtido[:300] + "…")
    print(f"{certos} de {len(casos)} testes passaram.")
`;

/** Nos testes, "chamada → esperado" é um caso; as outras linhas são preparação. */
export function montarPython(codigo: string, testes: string): string {
  const linhas = testes.split("\n"), casos = linhas.filter((l) => l.includes(" → ")).map((l) => l.split(" → "));
  const preparo = linhas.filter((l) => !l.includes(" → ")).join("\n");
  return `${codigo}\n\n${preparo}\n${CORRETOR}\n_conferir(${JSON.stringify(casos)}, globals())\n`;
}

/** As linhas da última tabela que o sandbox escreveu, sem os nomes das colunas. */
export function ultimaTabela(saida: string): string[] | null {
  const linhas = saida.trimEnd().split("\n");
  const fim = linhas.findLastIndex((l) => /^\(\d+ linhas?\b.*\)$/.test(l));
  const topo = linhas.slice(0, fim).findLastIndex((l) => /^-+(\+-+)*$/.test(l.replace(/-\+-/g, "+")));
  if (fim < 0 || topo < 0) return null;
  return linhas.slice(topo + 1, fim).map((l) => l.split("|").map((c) => c.trim()).join(" | "));
}

async function conferirSql({ solucao, testes, verificar }: Prova, codigo: string, escrever: Escrever): Promise<Resultado> {
  const rodar = async (preparo: string, sql: string) => {
    let saida = "";
    const fim = await executar("sql", `${preparo}\n;${sql}\n;${verificar}`, (t) => { saida += t; });
    return { fim, saida, tabela: ultimaTabela(saida) };
  };
  let certos = 0;
  const casos = [["com o banco de exemplo", ""], ["com outras linhas no banco", testes]] as const;
  for (const [nome, preparo] of casos) {
    const seu = await rodar(preparo, codigo);
    if (seu.fim === "parado") return "parado";
    if (seu.fim === "erro") { escrever(`✗ ${nome}\n${seu.saida}`); continue; }
    const certo = await rodar(preparo, solucao);
    if (certo.fim !== "ok") return certo.fim;
    if (seu.tabela && seu.tabela.join("\n") === certo.tabela!.join("\n")) { certos++; escrever(`✓ ${nome}\n`); continue; }
    const mostrar = (t: string[] | null) => (t ? t.map((l) => `        ${l}`).join("\n") || "        (nenhuma linha)" : "        nenhuma tabela: termine com um SELECT");
    escrever(`✗ ${nome}\n    esperado:\n${mostrar(certo.tabela)}\n    obtido:\n${mostrar(seu.tabela)}\n`);
  }
  escrever(`${certos} de ${casos.length} testes passaram.\n`);
  return certos === casos.length ? "passou" : "falhou";
}

export async function conferir(prova: Prova, codigo: string, escrever: Escrever): Promise<Resultado> {
  if (prova.linguagem === "sql") return conferirSql(prova, codigo, escrever);
  let saida = "";
  const fim = await executar("python", montarPython(codigo, prova.testes), (t) => { saida += t; escrever(t); });
  if (fim !== "ok") return fim;
  const placar = /(\d+) de (\d+) testes passaram\.\n$/.exec(saida);
  return placar && placar[1] === placar[2] ? "passou" : "falhou";
}
