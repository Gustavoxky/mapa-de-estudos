"""Os ajustes de cada máquina. Os programas os releem a cada segundo.

ajustar                 mostra os valores
ajustar tentativas 1    muda um deles"""
import json, os, socket, sys

PADRAO = {
    "loja": {
        "tentativas": (4, "quantas vezes tentar de novo depois da primeira"),
        "espera_ms": (0, "espera antes de tentar de novo; dobra a cada vez, com sorteio"),
        "orcamento": (1000, "novas tentativas permitidas para cada 100 pedidos"),
    },
    "pagamento": {
        "fila_maxima": (3000, "pedidos que podem esperar; acima disso, recusa na hora"),
    },
}
ARQUIVO = "/estado/ajustes.json"
MEUS = PADRAO[socket.gethostname()]


def ler():
    valores = {nome: valor for nome, (valor, _) in MEUS.items()}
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
        if nome not in MEUS or not valor.isdecimal() or int(valor) > 100_000:
            sys.exit(f"Use: ajustar <{'|'.join(MEUS)}> <número inteiro>")
        valores[nome] = int(valor)
        with open(ARQUIVO + ".novo", "w") as f:
            json.dump(valores, f)
        os.replace(ARQUIVO + ".novo", ARQUIVO)
    elif len(sys.argv) != 1:
        sys.exit(__doc__)
    for nome, (_, texto) in MEUS.items():
        print(f"{nome:<12} {valores[nome]:>5}  {texto}")
