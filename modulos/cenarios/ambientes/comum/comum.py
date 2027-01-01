"""O que os cenários em Python têm em comum. Cada um monta esta pasta em /comum, só para leitura."""
import asyncio, json, os, shutil, sys, threading, time


class Codigo:
    """Um arquivo que a pessoa edita: copiado do cenário na primeira vez e relido quando muda.
    Se a versão nova não carregar, continua valendo a anterior."""

    def __init__(self, arquivo, modelo, *nomes):
        self.arquivo, self.nomes, self.lido, self.espaco = arquivo, nomes, None, {}
        if not os.path.exists(arquivo):
            shutil.copy(modelo, arquivo)

    def __getitem__(self, nome):
        mudou = os.stat(self.arquivo).st_mtime_ns
        if mudou != self.lido:
            self.lido = mudou
            try:
                novo = {}
                with open(self.arquivo) as f:
                    exec(compile(f.read(), self.arquivo, "exec"), novo)
                for n in self.nomes:
                    novo[n]
                self.espaco = novo
                print(f"Li {self.arquivo}.")
            except Exception as e:
                print(f"{self.arquivo} não carrega, continuo com a versão anterior: {e!r}")
        return self.espaco[nome]


def carregar(arquivo, nome):
    """A função de um arquivo, para a conferência. None se ele não carrega."""
    try:
        espaco = {}
        with open(arquivo) as f:
            exec(compile(f.read(), arquivo, "exec"), espaco)
        return espaco[nome]
    except Exception:
        return None


def tentar(funcao, *dados):
    """O resultado, ou o texto do erro."""
    try:
        return funcao(*dados)
    except Exception as e:
        return f"erro: {e!r}"


def mudou_em(arquivo):
    return os.stat(arquivo).st_mtime if os.path.exists(arquivo) else 0


def linhas(arquivo, ultimas=None):
    try:
        with open(arquivo, errors="replace") as f:
            tudo = [l for l in f if l.endswith("\n")]
        return [json.loads(l) for l in (tudo[-ultimas:] if ultimas else tudo)]
    except FileNotFoundError:
        return []


trava = threading.Lock()


def anotar(arquivo, **dados):
    """Acrescenta uma linha. Depois de 8 MB, fica só a metade mais nova, para um cenário esquecido no ar não encher o disco."""
    with trava:
        with open(arquivo, "a") as f:
            f.write(json.dumps({"hora": round(time.time(), 2), **dados}, ensure_ascii=False) + "\n")
            cheio = f.tell() > 8 * 2**20
        if cheio:
            with open(arquivo, errors="replace") as f:
                f.seek(4 * 2**20)
                f.readline()
                resto = f.read()
            gravar(arquivo, resto)


def ler(arquivo, padrao=None):
    try:
        with open(arquivo) as f:
            return json.load(f)
    except (FileNotFoundError, ValueError):
        return padrao


def gravar(arquivo, dados):
    with open(arquivo + ".novo", "w") as f:
        f.write(dados if isinstance(dados, str) else json.dumps(dados, ensure_ascii=False))
    os.replace(arquivo + ".novo", arquivo)


def pegar(arquivo):
    """O pedido deixado por um botão ou comando, uma vez só. None se não há."""
    try:
        with open(arquivo) as f:
            texto = f.read().strip()
        os.remove(arquivo)
        return texto
    except FileNotFoundError:
        return None


async def servir(porta, responder):
    """Um servidor que recebe e devolve uma linha de JSON por conexão."""
    async def atender(leitor, escritor):
        try:
            escritor.write(json.dumps(await responder(json.loads(await leitor.readline())), ensure_ascii=False).encode() + b"\n")
            await escritor.drain()
        except (OSError, ValueError):
            pass
        finally:
            escritor.close()
    return await asyncio.start_server(atender, "0.0.0.0", porta, limit=2**22)


async def chamar(maquina, porta, **pedido):
    leitor, escritor = await asyncio.open_connection(maquina, porta, limit=2**22)
    try:
        escritor.write(json.dumps(pedido).encode() + b"\n")
        return json.loads(await leitor.readline())
    finally:
        escritor.close()


if __name__ == "__main__" and sys.argv[1:2] == ["relatar"]:
    # relatar <pasta> <explicação dos campos> <campos>...
    _, _, pasta, uso, *campos = sys.argv
    if len(campos) != uso.count("<"):
        sys.exit(f"Use: relatar {uso}")
    gravar(f"{pasta}/relatorio", [c.lower() for c in campos])
    print("Registrado:", *campos)
