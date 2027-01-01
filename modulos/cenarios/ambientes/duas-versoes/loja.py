"""Uma cópia da loja. As duas usam o mesmo banco, /dados/loja.db. Cada uma grava e lê 5 pedidos por segundo,
com o código de /dados/versoes que estiver em uso nela. Trocar a versão não derruba a cópia.
Anota em /dados/eventos.<máquina>: hora, resultado, versão e os campos do pedido gravado."""
import json, os, random, shutil, socket, sqlite3, time

EU = socket.gethostname()
if EU == "loja1" and not os.path.exists("/dados/pronto"):
    shutil.copytree("/cenario/versoes", "/dados/versoes", dirs_exist_ok=True)
    for m in ("loja1", "loja2"):
        with open(f"/dados/em_uso.{m}", "w") as f:
            f.write("v1")
    with sqlite3.connect("/dados/loja.db") as b:
        b.execute("CREATE TABLE pedidos (id INTEGER PRIMARY KEY, dados TEXT NOT NULL)")
        b.executemany("INSERT INTO pedidos (dados) VALUES (?)", [(json.dumps({"total": i % 500 + 0.5}),) for i in range(500)])
    open("/dados/pronto", "w").close()
while not os.path.exists("/dados/pronto"):
    time.sleep(0.2)
banco = sqlite3.connect("/dados/loja.db", timeout=5, autocommit=True)
atual, codigo, antes = None, None, None
while True:
    with open(f"/dados/em_uso.{EU}") as f:
        versao = f.read().strip()
    try:
        mudou = versao, os.stat(f"/dados/versoes/{versao}.py").st_mtime_ns
        if mudou != atual:
            espaco = {}
            with open(f"/dados/versoes/{versao}.py") as f:
                exec(compile(f.read(), versao, "exec"), espaco)
            codigo, atual = (espaco["gravar"], espaco["ler"]), mudou
            print(f"Versão {versao} em uso.")
    except Exception as e:
        if (versao, None) != atual:
            print(f"A versão {versao} não carrega, continuo com a anterior: {e!r}")
        atual = versao, None
    campos = "-"
    try:
        gravar, ler = codigo
        total = random.randint(1, 50000) / 100
        novo = gravar(total)
        campos = "+".join(sorted(novo)) or "-"
        banco.execute("INSERT INTO pedidos (dados) VALUES (?)", (json.dumps(novo),))
        # metade das leituras é de pedidos recentes, que podem ser da outra cópia
        maior = banco.execute("SELECT max(id) FROM pedidos").fetchone()[0]
        n = random.randint(max(1, maior - 20), maior) if random.random() < 0.5 else random.randint(1, maior)
        dados, = banco.execute("SELECT dados FROM pedidos WHERE id = ?", (n,)).fetchone()
        if not isinstance(ler(json.loads(dados)), (int, float)):
            raise TypeError("o total não é um número")
        agora = "ok"
    except Exception as e:
        agora = f"Não consigo ler um pedido: {e!r}"
    with open(f"/dados/eventos.{EU}", "a") as f:
        f.write(f"{time.time():.2f} {'ok' if agora == 'ok' else 'erro'} {versao} {campos}\n")
    if agora != "ok" and agora != antes:
        print(agora)
        antes = agora
    time.sleep(0.2)
