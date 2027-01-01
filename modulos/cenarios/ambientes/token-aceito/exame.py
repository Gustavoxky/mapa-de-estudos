"""Passa tokens bons, falsos e fora de lugar por conferir.py. Responde em JSON."""
import json, secrets

from comum import carregar, linhas
from tokens import criar

f, chave, agora = carregar("/dados/conferir.py", "conferir"), secrets.token_hex(32).encode(), 1_800_000_000
certo = {"iss": "provedor", "aud": "painel", "exp": agora + 600, "nome": "Ana", "papel": "gestor"}


def aceita(token):
    try:
        dados = f(token, chave, agora)
        return isinstance(dados, dict) and dados.get("nome") == "Ana"
    except Exception:
        return False


sem = lambda campo: {k: v for k, v in certo.items() if k != campo}
bom = criar(certo, chave).split(".")
trocado = criar(certo | {"papel": "visitante"}, chave).split(".")
falsos = {**{f"com alg {a!r} e sem assinatura": criar(certo, None, a) for a in ("none", "None", "NONE", "", "HS512", "HS256")}, "com a assinatura de outro token": ".".join([bom[0], bom[1], trocado[2]]),
          "assinado com uma chave vazia": criar(certo, b""), "com alg 'none' e a assinatura de outro token": ".".join([criar(certo, None, "none").rpartition(".")[0], trocado[2]])}
fora = {"vencido": certo | {"exp": agora - 60}, "sem prazo": sem("exp"), "de outra aplicação": certo | {"aud": "jogo"}, "sem aplicação": sem("aud"), "de outro emissor": certo | {"iss": "outro"}, "sem emissor": sem("iss")}
print(json.dumps({
    "entradas": [e["falso"] for e in linhas("/dados/entradas")], "aceitaBom": aceita(".".join(bom)),
    "falsos": [n for n, t in falsos.items() if aceita(t)], "fora": [n for n, d in fora.items() if aceita(criar(d, chave))],
}))
