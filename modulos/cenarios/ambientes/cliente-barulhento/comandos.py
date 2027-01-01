"""empresas   por empresa, no último minuto: tarefas, espera, recusas e o tempo de trabalhador que usou"""
import time

from comum import linhas

agora, porem = time.time(), {}
for t in linhas("/dados/tarefas", 5000):
    if t["hora"] > agora - 60:
        porem.setdefault(t["cliente"], []).append(t)
print("empresa  feitas  recusadas  espera mediana  trabalhador usado")
for c in sorted(porem):
    feitas = [t for t in porem[c] if not t["recusada"]]
    espera = sorted(t["espera_ms"] for t in feitas)
    print(f"{c:<8} {len(feitas):>6} {len(porem[c]) - len(feitas):>10} {(str(espera[len(espera) // 2]) + ' ms') if espera else '-':>15} {sum(t['trabalho_ms'] for t in feitas) / 1000:>16.1f} s")
