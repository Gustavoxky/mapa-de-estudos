from functools import lru_cache


@lru_cache(maxsize=None)  # a loja costuma pedir o mesmo recibo duas vezes seguidas
def gerar(numero):
    return "".join(f"{i:05} item do recibo {numero}\n" for i in range(12000))
