"""A fila: 4 partições, cada uma um arquivo em /fila em que só se acrescenta. Cada produto cai sempre na mesma partição,
e por isso as mudanças de preço dele são lidas em ordem."""
import json

PARTICOES, PRODUTOS = 4, 12


def preco(produto, versao):
    return round(10 + (produto * 7 + versao * 1.37) % 50, 2)


def mensagens(particao):
    try:
        with open(f"/fila/{particao}") as f:
            return [json.loads(l) for l in f if l.endswith("\n")]
    except FileNotFoundError:
        return []


def linhas(arquivo):
    try:
        with open(arquivo) as f:
            return [json.loads(l) for l in f]
    except FileNotFoundError:
        return []


def posicao(particao):
    """Até onde a loja já leu a partição."""
    try:
        with open(f"/loja/posicao.{particao}") as f:
            return int(f.read())
    except FileNotFoundError:
        return 0
