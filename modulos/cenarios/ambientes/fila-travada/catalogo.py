"""Publica 4 mudanças de preço por segundo. Um parceiro novo, que só cuida do produto 6, manda o preço como texto."""
import json, random, time

from fila import PARTICOES, PRODUTOS, mensagens, preco

versoes = dict.fromkeys(range(1, PRODUTOS + 1), 0)
for particao in range(PARTICOES):
    for m in mensagens(particao):
        versoes[m["produto"]] = m["versao"]
print("Catálogo no ar: 4 mudanças de preço por segundo.")
n = 0
while True:
    n += 1
    parceiro = n % 16 == 0
    produto = n if n <= PRODUTOS else 6 if parceiro else random.randint(1, PRODUTOS)
    versoes[produto] += 1
    valor = preco(produto, versoes[produto])
    m = {"produto": produto, "versao": versoes[produto], "preco": "R$ " + f"{valor:.2f}".replace(".", ",") if parceiro else valor}
    with open(f"/fila/{produto % PARTICOES}", "a") as f:
        f.write(json.dumps(m) + "\n")
    time.sleep(0.25)
