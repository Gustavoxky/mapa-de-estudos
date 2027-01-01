"""Resume em JSON as gravações e os congelamentos. Roda na máquina deposito."""
import json, os, time

import ajustes


def ler(arquivo):
    try:
        with open(arquivo) as f:
            return [l.split() for l in f]
    except FileNotFoundError:
        return []


def hora(arquivo):
    return os.stat(arquivo).st_mtime if os.path.exists(arquivo) else 0


gravacoes = [(float(h), int(t), int(m), a == "1") for h, t, m, a, _ in ler("/deposito/gravacoes")]
congelou = [float(h) for h, in ler("/sinais/congelamentos")]
ultimo = congelou[-1] if congelou else None
validas = [g[0] for g in gravacoes if g[3] and g[1] == g[2]]
ajuste, regra = hora("/sinais/ajustes.json"), hora("/deposito/regra.py")
perto = [h for h in validas if ultimo and h >= ultimo - 3]
print(json.dumps({
    "velhasAceitas": sum(g[3] and g[1] < g[2] for g in gravacoes), "velhasAceitasDesdeRegra": sum(g[3] and g[1] < g[2] and g[0] > regra + 1 for g in gravacoes),
    "ultimaValida": time.time() - validas[-1] if validas else None, "congelou": ultimo, "regra": regra, "ajuste": ajuste,
    # quem dormiu já acordou e tentou gravar
    "acordou": bool(ultimo and any(g[0] > ultimo and g[1] < g[2] for g in gravacoes)),
    "buraco": max((b - a for a, b in zip(perto, perto[1:])), default=None),
    # os 3 primeiros segundos ainda podem ter uma troca causada pelo ajuste anterior
    "trocas": len({g[1] for g in gravacoes if g[0] > ajuste + 3}) - 1, "congelamentos": sum(h > ajuste for h in congelou), **ajustes.ler(),
}))
