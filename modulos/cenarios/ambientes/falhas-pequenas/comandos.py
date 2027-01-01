"""achados             o relatório do teste anterior
corrigir <falha>    corrige uma falha; vale na hora
desfazer <falha>    traz a falha de volta
corrigidas          o que já está corrigido"""
import sys

from comum import gravar, ler

FALHAS, feitas = ("erro", "copia", "relatorio", "convite", "perfil", "versao"), ler("/dados/corrigidas", [])
match sys.argv[1:]:
    case ["achados"]:
        sys.exit(print(open("/cenario/achados.txt").read()))
    case ["corrigir", f] if f in FALHAS:
        feitas = sorted({*feitas, f})
    case ["desfazer", f] if f in FALHAS:
        feitas = [x for x in feitas if x != f]
    case ["corrigidas"]:
        pass
    case _:
        sys.exit(__doc__)
gravar("/dados/corrigidas", feitas)
print("Corrigidas:", ", ".join(feitas) or "nenhuma")
