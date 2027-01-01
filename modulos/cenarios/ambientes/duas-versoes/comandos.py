"""publicar <loja1|loja2> <versão>   troca a versão em uso em uma das cópias
versoes                            mostra o que cada cópia usa e as versões que existem
formatos                           conta os pedidos do banco por formato"""
import os, sqlite3, sys

match sys.argv[1:]:
    case ["publicar", "loja1" | "loja2" as maquina, versao] if os.path.basename(versao) == versao and os.path.exists(f"/dados/versoes/{versao}.py"):
        with open(f"/dados/em_uso.{maquina}.novo", "w") as f:
            f.write(versao)
        os.replace(f"/dados/em_uso.{maquina}.novo", f"/dados/em_uso.{maquina}")
        print(f"{maquina} passa a usar {versao}.")
    case ["versoes"]:
        for maquina in ("loja1", "loja2"):
            with open(f"/dados/em_uso.{maquina}") as f:
                print(maquina, "usa", f.read())
        print("Em /dados/versoes:", *sorted(v.removesuffix(".py") for v in os.listdir("/dados/versoes") if v.endswith(".py")))
    case ["formatos"]:
        for linha in sqlite3.connect("/dados/loja.db", timeout=5).execute("SELECT (SELECT group_concat(key) FROM json_each(dados)) AS campos, count(*) FROM pedidos GROUP BY 1"):
            print(*linha)
    case _:
        sys.exit(__doc__)
