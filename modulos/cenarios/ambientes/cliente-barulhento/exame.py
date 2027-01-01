"""Prova as duas funções com filas inventadas e mede o serviço ao vivo. Responde em JSON."""
import json, random, time

from comum import carregar, ler, linhas, mudou_em, tentar

e, a, papeis = carregar("/dados/escolher.py", "escolher"), carregar("/dados/aceitar.py", "aceitar"), ler("/dados/papeis")
x, y, z = random.sample(["e1", "e2", "e3", "e4", "e5"], 3)
fila = lambda *cs: [{"cliente": c, "chegou": 1000.0 + i} for i, c in enumerate(cs)]
# cada prova: a fila, quem ocupa trabalhadores e as posições certas
provas = [(fila(*[x] * 50, y), {x: 3}, [50]), (fila(*[x] * 30, y, *[x] * 9, z), {x: 4}, [30, 40]), (fila(x, x, x), {x: 2}, [0]), (fila(y, x), {}, [0, 1]), (fila(*[x] * 20, y, y), {x: 2, y: 1}, [20])]
agora, desde_e, desde_a = time.time(), mudou_em("/dados/escolher.py"), mudou_em("/dados/aceitar.py")
outros = [t for t in linhas("/dados/tarefas", 6000) if t["cliente"] != papeis["pesado"]]
esperas = sorted(t["espera_ms"] for t in outros if not t["recusada"] and t["chegou"] > max(desde_e, agora - 20))
recentes = [t for t in linhas("/dados/tarefas", 6000) if t["chegou"] > max(desde_a + 2, agora - 15)]
print(json.dumps({
    "relato": ler("/dados/relatorio"), "pesado": papeis["pesado"], "falante": papeis["falante"],
    "escolhas": [tentar(e, f, dict(r)) in certas for f, r, certas in provas], "medidas": len(esperas), "p95": esperas[len(esperas) * 95 // 100] if esperas else None,
    "aceitaNormal": [tentar(a, y, n, t) for n, t in ((0, 0), (2, 20), (0, 300), (15, 60))], "aceitaExcesso": [tentar(a, x, n, n + 5) for n in (60, 200)],
    "recusouPesado": sum(t["recusada"] for t in recentes if t["cliente"] == papeis["pesado"]), "recusouOutros": sum(t["recusada"] for t in recentes if t["cliente"] != papeis["pesado"]), "recentes": len(recentes),
}))
