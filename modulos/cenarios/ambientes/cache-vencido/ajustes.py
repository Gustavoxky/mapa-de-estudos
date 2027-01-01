"""Os ajustes. Valem em até um segundo.

ajustar              mostra os valores
ajustar nome valor   muda um deles"""
import json, os, sys

# nome: (valor inicial, valores aceitos, explicação)
OPCOES = {
    "juntar": ("nao", ("nao", "sim"), "sim: pedidos do mesmo produto esperam uma única consulta"),
    "servir_vencido": (0, range(0, 61), "segundos em que o valor vencido ainda é servido, enquanto outro é buscado"),
    "espalhar": (0, range(0, 61), "sorteia até tantos segundos a mais na validade de cada produto"),
}
ARQUIVO = "/loja/ajustes.json"


def ler():
    valores = {nome: inicial for nome, (inicial, _, _) in OPCOES.items()}
    try:
        with open(ARQUIVO) as f:
            valores.update(json.load(f))
    except (OSError, ValueError):
        pass
    return valores


def mudar(nome, valor):
    _, aceitos, _ = OPCOES.get(nome) or sys.exit(f"Os ajustes são: {', '.join(OPCOES)}.")
    if isinstance(aceitos, range):
        if not valor.isdecimal() or int(valor) not in aceitos:
            sys.exit(f"{nome} vai de {aceitos[0]} a {aceitos[-1]}.")
        valor = int(valor)
    elif valor not in aceitos:
        sys.exit(f"{nome} pode ser: {', '.join(aceitos)}.")
    valores = ler() | {nome: valor}
    with open(ARQUIVO + ".novo", "w") as f:
        json.dump(valores, f)
    os.replace(ARQUIVO + ".novo", ARQUIVO)


if __name__ == "__main__":
    if len(sys.argv) == 3:
        mudar(*sys.argv[1:])
    elif len(sys.argv) != 1:
        sys.exit(__doc__)
    for nome, (_, _, texto) in OPCOES.items():
        print(f"{nome:<15} {ler()[nome]:<9} {texto}")
