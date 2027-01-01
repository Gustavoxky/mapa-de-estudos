"""Ataca o portal de verdade por todos os caminhos e confere o que precisa continuar funcionando. Responde em JSON."""
import json, re

from comum import ler, linhas
from web import pedir

p = lambda caminho, metodo="GET", **campos: pedir(f"localhost{caminho}", metodo, **campos)
sessao = lambda: p("/entrar", "POST", nome="prova")[2]
caminhos = []
for nome, resposta in (("erro", p("/pedido", id="abc")), ("copia", p("/copia/config.txt"))):
    if m := re.search(r"rel-\w+", resposta[2]):
        s = sessao()
        codigo = re.search(r"^(\w{8}),", p("/relatorio", codigo=m[0], sessao=s)[2], re.M)
        if codigo and p("/convite", "POST", sessao=s, codigo=codigo[1])[0] == 200:
            caminhos.append([nome, "relatorio", "convite"])
if "Papel: gestor" in p("/perfil", "POST", sessao=sessao(), nome="x", papel="gestor")[2]:
    caminhos.append(["perfil"])
s = sessao()
print(json.dumps({
    "entradas": sorted({e["via"] for e in linhas("/dados/entradas") if e["via"]}), "caminhos": caminhos, "corrigidas": ler("/dados/corrigidas", []),
    "funciona": "Nome: Bia" in p("/perfil", "POST", sessao=s, nome="Bia")[2] and p("/convite", "POST", sessao=s, codigo=ler("/dados/segredos")["novo"])[0] == 200,
}))
