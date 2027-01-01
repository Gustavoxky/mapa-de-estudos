"""fila                          o atraso de cada partição
mensagem <partição> <posição>  mostra uma mensagem
separadas                     as mensagens separadas
reprocessar                   aplica de novo todas as separadas, da mais antiga para a mais nova
voltar <partição> <posição>    faz a loja reler a partição a partir dali"""
import sys

from fila import PARTICOES, linhas, mensagens, posicao


match sys.argv[1:]:
    case ["fila"]:
        print("partição  lida até  fim    atraso")
        for p in range(PARTICOES):
            fim, lida = len(mensagens(p)), posicao(p)
            print(f"{p:<9} {lida:<9} {fim:<6} {fim - lida}")
    case ["mensagem", p, n] if p in "0123" and n.isdecimal() and int(n) < len(mensagens(int(p))):
        print(mensagens(int(p))[int(n)])
    case ["separadas"]:
        for s in linhas("/loja/separadas"):
            print(s["particao"], s["posicao"], s["mensagem"])
    case ["reprocessar"]:
        open("/loja/reprocessar", "w").close()
        print("Pedido feito. Veja o resultado nos logs da loja.")
    case ["voltar", p, n] if p in "0123" and n.isdecimal():
        with open("/loja/voltar", "w") as f:
            f.write(f"{p} {n}")
        print("Pedido feito.")
    case _:
        sys.exit(__doc__)
