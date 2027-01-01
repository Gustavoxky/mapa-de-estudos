"""Os ajustes do trabalhador. Valem a partir do próximo lote.

ajustar                 mostra os valores
ajustar chave pedido    muda um deles"""
import json, os, sys

OPCOES = {
    "confirmar": (("depois", "antes"), "quando tirar o pedido da fila: depois ou antes de cobrar"),
    "chave": (("nenhuma", "tentativa", "pedido"), "chave de idempotência: nenhuma, nova a cada tentativa, ou uma por pedido"),
}
ARQUIVO = "/estado/ajustes.json"


def ler():
    valores = {nome: opcoes[0] for nome, (opcoes, _) in OPCOES.items()}
    try:
        with open(ARQUIVO) as f:
            valores.update(json.load(f))
    except (OSError, ValueError):
        pass
    return valores


if __name__ == "__main__":
    valores = ler()
    if len(sys.argv) == 3:
        nome, valor = sys.argv[1:]
        if valor not in OPCOES.get(nome, ((),))[0]:
            sys.exit("Use: " + " ou ".join(f"ajustar {n} {'|'.join(o)}" for n, (o, _) in OPCOES.items()))
        valores[nome] = valor
        with open(ARQUIVO + ".novo", "w") as f:
            json.dump(valores, f)
        os.replace(ARQUIVO + ".novo", ARQUIVO)
    elif len(sys.argv) != 1:
        sys.exit(__doc__)
    for nome, (_, texto) in OPCOES.items():
        print(f"{nome:<10} {valores[nome]:<10} {texto}")
