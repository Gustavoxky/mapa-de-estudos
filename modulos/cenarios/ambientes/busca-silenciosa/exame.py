"""Mede a busca com o gabarito e prova a regra de publicação. Responde em JSON."""
import json

from comum import carregar, ler, linhas, mudou_em, tentar
from vetores import acerto, documentos

uso = ler("/dados/em_uso.json")
indice, regra = ler(f"/dados/indices/{uso['indice']}.json"), carregar("/dados/porta.py", "pode_publicar")
m = lambda a, l=30: {"acerto": a, "erros": 0, "latencia_ms": l}
desde = mudou_em("/dados/porta.py")
print(json.dumps({
    "relato": ler("/dados/relatorio"), "queda": ler("/dados/queda"), "modelo": uso["modelo"], "indice": indice["modelo"], "acerto": acerto(uso["modelo"], indice["vetores"], documentos()),
    "barraPior": [tentar(regra, m(0.98), m(a, 12)) for a in (0.1, 0.5, 0.8)], "aceitaIgual": [tentar(regra, m(0.95), m(a)) for a in (0.95, 1.0)],
    "tentativas": [[p["versao"], p["foi"]] for p in linhas("/dados/publicacoes") if p["hora"] > desde],
}))
