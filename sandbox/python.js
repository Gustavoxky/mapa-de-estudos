import { loadPyodide } from "./motores/python/pyodide.mjs";

const LIMITE = 50_000; // letras por execução: um laço com print não pode travar a página
const base = new URL("./motores/python/", import.meta.url).href;
/* Sem print, mostra o valor da última linha; se nem isso houver, o que o código deixou definido. */
const RODAR = `
from pyodide.code import eval_code_async as _avaliar
import reprlib as _r, types as _t
async def _rodar(codigo, g):
    antes = set(g)
    valor = await _avaliar(codigo, g, filename="sandbox.py")
    if valor is not None:
        print(repr(valor))
    return antes
def _definidos(antes, g):
    curto = _r.Repr(maxstring=200, maxother=200, maxlist=20, maxdict=20, maxset=20, maxtuple=20)
    novos = {k: v for k, v in g.items() if k not in antes and not k.startswith("_") and not isinstance(v, _t.ModuleType)}
    valores = [f"{k} = {curto.repr(v)}" for k, v in novos.items() if not callable(v)]
    nomes = [k for k, v in novos.items() if callable(v)]
    if valores: print("Nada foi impresso. Valores ao final:", *valores, sep="\\n")
    elif nomes: print("Nada foi impresso. Definido, mas ainda não usado: " + ", ".join(nomes))
    else: print("Nada foi impresso, e nada foi definido.")
`;
const pronto = loadPyodide({ indexURL: base, packageBaseUrl: base }).then((py) => { py.runPython(RODAR); return py; });
let fila = pronto.then(() => postMessage({ tipo: "pronto" }));

async function executar({ id, codigo }) {
  const py = await pronto;
  let escritas = 0;
  const escrever = (texto) => {
    if (escritas > LIMITE) return;
    escritas += texto.length + 1;
    postMessage({ tipo: "saida", id, texto: escritas > LIMITE ? "… saída cortada: passou de 50 mil letras\n" : `${texto}\n` });
  };
  py.setStdout({ batched: escrever });
  py.setStderr({ batched: escrever });
  py.setStdin({ error: true });
  const globais = py.toPy({ __name__: "__main__" });
  const [rodar, definidos] = [py.globals.get("_rodar"), py.globals.get("_definidos")];
  try {
    await py.loadPackagesFromImports(codigo, { messageCallback() {}, errorCallback() {} });
    const antes = await rodar(codigo, globais);
    if (!escritas) definidos(antes, globais);
    antes.destroy();
    postMessage({ tipo: "fim", id, ok: true });
  } catch (e) {
    // só interessa o trecho do código da pessoa, e não o caminho por dentro do motor
    const linhas = String(e.message).trimEnd().split("\n");
    const inicio = linhas.findIndex((l) => l.includes('File "sandbox.py"'));
    escrever((inicio > 0 ? linhas.slice(inicio) : linhas).join("\n"));
    postMessage({ tipo: "fim", id, ok: false });
  } finally {
    globais.destroy();
  }
}

onmessage = ({ data }) => { fila = fila.then(() => executar(data)); };
