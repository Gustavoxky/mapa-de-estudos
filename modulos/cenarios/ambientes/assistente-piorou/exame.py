"""Prova o interpretador com respostas das duas versões e mede a triagem ao vivo. Responde em JSON."""
import json, random, time

from ajustes import ajustes
from comum import carregar, ler, linhas, mudou_em, tentar
from triagem import ANTIGA, CATEGORIAS, NOVA, responder

f, sorte = carregar("/dados/interpretar.py", "interpretar"), random.Random(3)


def prova(versao):
    """As categorias que o interpretador erra, com respostas em que o modelo acertou."""
    ruins = set()
    for c in CATEGORIAS:
        for _ in range(5):
            texto = responder(versao, c, type("Certo", (), {"random": lambda _: 0, "choice": sorte.choice})())
            if tentar(f, texto) != c:
                ruins.add(c)
    return sorted(ruins)


lixo = [tentar(f, t) for t in ("Desculpe, não posso ajudar com isso.", "", '{"categoria": "banana"}', "O cliente fala de cobranca ou entrega, não sei.")]
agora, vivos = time.time(), linhas("/dados/aovivo", 600)
desde = max(mudou_em("/dados/interpretar.py"), mudou_em("/dados/ajustes.json"))
novos = [v for v in vivos if v["hora"] > desde + 1]
print(json.dumps({
    "relato": ler("/dados/relatorio"), "certo": [NOVA, "cancelamento"], "errosAntiga": prova(ANTIGA), "errosNova": prova(NOVA), "inventa": any(x in CATEGORIAS or x == "banana" for x in lixo),
    "vistos": len(novos), "acerto": sum(v["dada"] == v["certa"] for v in novos) / max(1, len(novos)), **ajustes(), "ajustou": mudou_em("/dados/ajustes.json"),
    "semResposta": [v["hora"] for v in vivos if v["dada"] == "-"], "versao": vivos[-1]["versao"], "agora": agora,
}))
