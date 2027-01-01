"""resumo            pedidos recentes da loja: mediana, p95, p99 e erros
grupos <campo>    o mesmo, separado por regiao, aparelho, pagamento ou versao
lentos [n]        os 8 pedidos mais lentos, entre os últimos 500 ou os últimos n
rastro <id>       tudo o que os serviços anotaram sobre um pedido"""
import sys

from comum import linhas


def medir(eventos):
    ms = sorted(e["ms"] for e in eventos)
    p = lambda x: ms[min(len(ms) - 1, int(len(ms) * x))]
    return f"{len(ms):>5} pedidos  mediana {p(.5):>4.0f}  p95 {p(.95):>4.0f}  p99 {p(.99):>4.0f} ms  {sum(not e['ok'] for e in eventos)} erros"


loja = linhas("/dados/eventos-loja", 500)
match sys.argv[1:]:
    case ["resumo"]:
        print(medir(loja))
    case ["grupos", "regiao" | "aparelho" | "pagamento" | "versao" as campo]:
        for valor in sorted({e[campo] for e in loja}):
            print(f"{valor:<11}", medir([e for e in loja if e[campo] == valor]))
    case ["lentos", *n] if all(x.isdecimal() for x in n):
        for e in sorted(loja[-int(n[0]):] if n else loja, key=lambda e: -e["ms"])[:8]:
            print(" ".join(f"{k}={e[k]}" for k in ("rastro", "ms", "regiao", "aparelho", "pagamento", "versao")))
    case ["rastro", qual]:
        for servico in ("loja", "precos", "frete", "tabela"):
            achados = [e for e in linhas(f"/dados/eventos-{servico}") if e["rastro"] == qual]
            for e in achados[:4]:
                print(f"{'' if servico == 'loja' else '    ' if servico == 'tabela' else '  '}{servico:<7} {e['ms']:>6} ms")
            if len(achados) > 4:
                print(f"    ... mais {len(achados) - 4} de {servico}, {sum(e['ms'] for e in achados):.0f} ms somando todas")
    case _:
        sys.exit(__doc__)
