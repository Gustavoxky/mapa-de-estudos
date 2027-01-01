"""buscar <palavras>            os 5 documentos que a busca devolve agora
situacao                     o modelo e o índice em uso, e os índices que existem
reindexar <nome> <v1|v2>     cria um índice, sem parar a busca; leva uns 5 segundos
usar <nome>                  põe um índice no ar
modelo <v1|v2>               troca o modelo usado nas perguntas"""
import os, sys

from comum import gravar, ler
from vetores import documentos, procurar

uso = ler("/dados/em_uso.json")
match sys.argv[1:]:
    case ["buscar", *palavras] if palavras:
        for i, nota in procurar(" ".join(palavras), uso["modelo"], ler(f"/dados/indices/{uso['indice']}.json")["vetores"]):
            print(nota, documentos()[i])
    case ["situacao"]:
        print(f"Perguntas com o modelo {uso['modelo']}, índice {uso['indice']}.")
        for n in sorted(os.listdir("/dados/indices")):
            if n.endswith(".json"):
                print(f"  índice {n[:-5]}: vetores do modelo {ler('/dados/indices/' + n)['modelo']}")
    case ["reindexar", nome, "v1" | "v2" as modelo] if nome.isalnum():
        gravar("/dados/reindexar", f"{nome} {modelo}")
        print("Começou. Os logs avisam quando terminar.")
    case ["usar", nome] if nome.isalnum() and os.path.exists(f"/dados/indices/{nome}.json"):
        gravar("/dados/em_uso.json", uso | {"indice": nome})
        print(f"Índice {nome} no ar.")
    case ["modelo", "v1" | "v2" as modelo]:
        gravar("/dados/em_uso.json", uso | {"modelo": modelo})
        print(f"Perguntas com o modelo {modelo}.")
    case _:
        sys.exit(__doc__)
