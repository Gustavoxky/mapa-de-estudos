"""Resume em JSON a vida do processo. Roda na máquina recibos."""
import json, os, time


def ler(arquivo):
    try:
        with open(arquivo) as f:
            return [l.split() for l in f]
    except FileNotFoundError:
        return []


with open("/sys/fs/cgroup/memory.events") as f:
    eventos = dict(l.split() for l in f)
memoria, saidas, publicacoes, foto = ler("/app/memoria"), ler("/app/saidas"), ler("/app/publicacoes"), ler("/app/retrato.txt")
ultima_saida = int(saidas[-1][0]) if saidas else 0
deste = [(int(h), int(kb)) for h, _, kb in memoria if int(h) > ultima_saida]
janela = [kb for h, kb in deste if h >= time.time() - 15]
print(json.dumps({
    "mortes": int(eventos["oom_kill"]), "retrato": float(foto[0][0]) if foto else 0, "vida": deste[-1][0] - deste[0][0] if deste else 0,
    "cresceu": (janela[-1] - janela[0]) / 1024 if len(janela) > 1 else 0, "memoria": deste[-1][1] / 1024 if deste else 0,
    "publicou": int(publicacoes[-1][0]) if publicacoes else None, "desligar": int(os.stat("/app/desligar.py").st_mtime), "agora": int(time.time()),
    "mortesPublicando": sum(c == "137" and bool(publicacoes) and int(h) >= int(publicacoes[-1][0]) for h, c in saidas),
}))
