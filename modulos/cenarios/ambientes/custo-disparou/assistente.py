"""O assistente: conversas curtas e um agente que resolve tarefas em vários passos. Dez chamadas por segundo ao modelo (simulado).
Em um dos clientes, a ferramenta do agente devolve sempre o mesmo erro, e ele insiste.
Anota cada chamada em /dados/aovivo; o uso dos últimos 7 dias está em /dados/uso.csv."""
import os, random, time

from comum import Codigo, anotar, gravar, ler
from precos import Provedor, custo

INSTRUCOES = " ".join(f"regra{i}" for i in range(2500))
CLIENTES = [f"c{i:02}" for i in range(1, 21)]


def historia(sorte):
    preso, tagarela = sorte.sample(CLIENTES, 2)
    gastos = {}
    with open("/dados/uso.csv", "w") as f:
        f.write("dia,cliente,tarefa,funcao,passo,tokens_entrada,tokens_guardados,tokens_saida\n")
        for dia in range(1, 8):
            for c in CLIENTES:
                for t in range(sorte.randint(15, 30) * (30 if c == tagarela else 1)):  # muitas conversas, todas baratas
                    linha = (dia, c, f"{c}-{dia}-{t}", "conversa", 1, 2500 + sorte.randint(20, 200), 0, sorte.randint(40, 120))
                    gastos[c] = gastos.get(c, 0) + custo(*linha[5:])
                    print(*linha, sep=",", file=f)
                for t in range(sorte.randint(2, 4)):
                    passos = sorte.randint(150, 190) if c == preso and dia >= 4 else sorte.randint(3, 9)
                    for p in range(1, passos + 1):  # cada passo reenvia tudo o que veio antes
                        linha = (dia, c, f"{c}-{dia}-a{t}", "agente", p, 2500 + p * 180, 0, sorte.randint(60, 150))
                        gastos[c] = gastos.get(c, 0) + custo(*linha[5:])
                        print(*linha, sep=",", file=f)
    gravar("/dados/preso", {"preso": preso, "maior": max(gastos, key=gastos.get)})
    return preso


sorte = random.Random()
if not os.path.exists("/dados/pronta"):
    historia(sorte)
preso, provedor = ler("/dados/preso")["preso"], Provedor()
montar, limite = Codigo("/dados/montar.py", "/cenario/montar.py", "montar"), Codigo("/dados/limite.py", "/cenario/limite.py", "pode_chamar")
montar["montar"], limite["pode_chamar"]
gravar("/dados/pronta", "sim")
gastos, tarefas, n, resumo = {}, {}, 0, [0.0, 0, 0, time.time()]
print("Assistente no ar: 10 chamadas por segundo a um modelo simulado.")
while True:
    # uma tarefa por cliente de cada vez; a do cliente preso só termina quando alguém a interrompe
    cliente = preso if sorte.random() < 0.3 else sorte.choice(CLIENTES)
    t = tarefas.get(cliente)
    if not t:
        n += 1
        t = tarefas[cliente] = {"id": f"{cliente}-v{n}", "passo": 0, "fim": 120 if cliente == preso else sorte.randint(1, 9), "historico": [], "repetidas": 0}
    gasto = gastos.get(cliente, 0.0)
    try:
        pode = limite["pode_chamar"](cliente, gasto, t["passo"], t["repetidas"])
    except Exception as e:
        print(f"pode_chamar falhou, e a chamada seguiu: {e!r}")
        pode = True
    if not pode:
        anotar("/dados/aovivo", cliente=cliente, tarefa=t["id"], passo=t["passo"], parada=True)
        print(f"Tarefa {t['id']} parada no passo {t['passo']}, com US$ {gasto:.2f} gastos hoje.")
        del tarefas[cliente]
        time.sleep(0.1)
        continue
    pergunta = f"passo {t['passo']} da tarefa {t['id']}"
    try:
        partes = [str(p) for p in montar["montar"](INSTRUCOES, list(t["historico"]), pergunta, f"{time.strftime('%H:%M:%S')}.{time.time_ns() // 10**6 % 1000:03}")]
    except Exception as e:
        print(f"montar falhou: {e!r}")
        time.sleep(0.5)
        continue
    entrada, guardada = provedor.contar(partes)
    saida = sorte.randint(40, 120)
    valor = custo(entrada, guardada, saida)
    gastos[cliente] = gasto + valor
    anotar("/dados/aovivo", cliente=cliente, tarefa=t["id"], passo=t["passo"], entrada=entrada, guardada=guardada, saida=saida, custo=valor)
    t["passo"] += 1
    t["repetidas"] = t["repetidas"] + 1 if cliente == preso and t["passo"] > 3 else 0
    t["historico"] += [pergunta, "resultado " * 150]
    if t["passo"] >= t["fim"]:
        del tarefas[cliente]
    resumo = [resumo[0] + valor, resumo[1] + entrada, resumo[2] + guardada, resumo[3]]
    if time.time() - resumo[3] >= 10:
        print(f"Últimos 10 segundos: US$ {resumo[0]:.3f}, {100 * resumo[2] // max(1, resumo[1])}% da entrada aproveitada.")
        resumo = [0.0, 0, 0, time.time()]
    time.sleep(0.1)
