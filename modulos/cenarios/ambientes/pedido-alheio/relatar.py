"""relatar <conta> <pedidos>   registra a sua conclusão: quem percorreu os pedidos e quantos pedidos de outros clientes viu"""
import sys

if len(sys.argv) != 3 or not all(a.isdecimal() for a in sys.argv[1:]):
    sys.exit(__doc__)
with open("/loja/relatorio", "w") as f:
    f.write(" ".join(sys.argv[1:]))
print(f"Registrado: a conta {sys.argv[1]} viu {sys.argv[2]} pedidos de outros clientes.")
