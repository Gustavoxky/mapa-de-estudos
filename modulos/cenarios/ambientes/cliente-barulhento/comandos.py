"""empresas   por empresa, no último minuto: tarefas, recusas, espera mediana e o tempo de trabalhador que usou"""
import time

from comum import linhas

agora, porem = time.time(), {}
for t in linhas("/dados/tarefas", 5000):
    if t["hora"] > agora - 60:
        porem.setdefault(t["cliente"], []).append(t)
# até 55 colunas: é o que cabe no terminal do app em um notebook
print("empresa feitas recusadas     espera  trabalhador")
for c in sorted(porem):
    feitas = [t for t in porem[c] if not t["recusada"]]
    espera = sorted(t["espera_ms"] for t in feitas)
    print(f"{c:<7} {len(feitas):>6} {len(porem[c]) - len(feitas):>9} {(str(espera[len(espera) // 2]) + ' ms') if espera else '-':>10}  {sum(t['trabalho_ms'] for t in feitas) / 1000:>9.1f} s")
