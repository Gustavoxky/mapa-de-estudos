"""Duas vezes por segundo, soma os pedidos. O defeito: abre uma transação e nunca a encerra nem fecha a conexão.
Se /estado/painel existir, um segundo programa, com o papel painel, abre todas as conexões que conseguir.
MAPA_VARIANTE troca o defeito: com b, ele trava a tabela em uma transação que não termina; com c, não há defeito aqui.
Fala o protocolo do PostgreSQL direto, para não depender de nenhuma biblioteca.
Anota em /estado/eventos a hora de cada relatório que deu certo."""
import asyncio, os, struct, time

VARIANTE = os.environ.get("MAPA_VARIANTE")


async def esperar(leitor):
    """Lê as respostas até o banco dizer que está pronto (Z). Um erro (E) vira exceção."""
    erro = None
    while True:
        tipo, tamanho = struct.unpack("!ci", await leitor.readexactly(5))
        corpo = await leitor.readexactly(tamanho - 4)
        if tipo == b"E":
            erro = next(c[1:].decode() for c in corpo.split(b"\0") if c[:1] == b"M")
            if b"FATAL" in corpo:
                raise ConnectionError(erro)
        if tipo == b"Z":
            if erro:
                raise ConnectionError(erro)
            return


async def abrir(papel, sql):
    leitor, escritor = await asyncio.open_connection("banco", 5432)
    try:
        dados = struct.pack("!i", 196608) + f"user\0{papel}\0database\0loja\0application_name\0{papel}\0\0".encode()
        escritor.write(struct.pack("!i", len(dados) + 4) + dados)
        await esperar(leitor)
        consulta = sql.encode() + b"\0"
        escritor.write(b"Q" + struct.pack("!i", len(consulta) + 4) + consulta)
        await esperar(leitor)
    except BaseException:
        escritor.close()
        raise
    return leitor, escritor


esquecidas = set()


async def esquecer(leitor, escritor):
    """Ninguém usa mais esta conexão, mas ela só acaba quando o banco a encerra."""
    try:
        while await leitor.read(4096):
            pass
    except OSError:
        pass
    finally:
        escritor.close()


async def repetir(papel, sql, intervalo, quando=lambda: True):
    antes = None
    while True:
        if quando():
            try:
                tarefa = asyncio.create_task(esquecer(*await abrir(papel, sql)))
                esquecidas.add(tarefa)
                tarefa.add_done_callback(esquecidas.discard)
                agora = "Funcionando."
                if papel == "relatorio":
                    with open("/estado/eventos", "a") as f:
                        f.write(f"{int(time.time())}\n")
            except (OSError, EOFError) as e:
                agora = f"Não consegui conectar: {e}"
            if agora != antes:
                print(f"{papel}: {agora}")
            antes = agora
        await asyncio.sleep(intervalo)


async def somar():
    """O relatório sem defeito: lê e fecha."""
    while True:
        try:
            (await abrir("relatorio", "SELECT sum(valor) FROM pedidos"))[1].close()
        except (OSError, EOFError) as e:
            print(f"relatorio: {e}")
        await asyncio.sleep(2)


async def travar():
    """De tempos em tempos, um relatório que não quer a tabela mudando enquanto lê. Ele nunca confirma a transação."""
    await asyncio.sleep(12)
    while True:
        try:
            conexao = await abrir("relatorio", "BEGIN; LOCK TABLE pedidos IN SHARE MODE; SELECT sum(valor) FROM pedidos")
            open("/estado/agiu", "w").close()
            await esquecer(*conexao)
        except (OSError, EOFError) as e:
            print(f"relatorio: {e}")
        await asyncio.sleep(8)


async def principal():
    if VARIANTE:
        await asyncio.gather(somar(), *([travar()] if VARIANTE == "b" else []))
    await asyncio.gather(
        repetir("relatorio", "BEGIN; SELECT sum(valor) FROM pedidos", 0.5),
        repetir("painel", "SELECT 1", 0.1, lambda: os.path.exists("/estado/painel")),
    )


asyncio.run(principal())
