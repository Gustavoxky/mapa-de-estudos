"""Duas cópias deste programa disputam a liderança. Só o líder grava no depósito, uma vez por segundo.
Se alguém criar /sinais/congelar, o líder para por inteiro logo antes de gravar, como em uma pausa longa do coletor
de lixo ou de uma máquina virtual. A pausa dura a validade da liderança mais 5 segundos, e ele não percebe que dormiu."""
import json, os, socket, time

import ajustes

EU = socket.gethostname()


def chamar(**pedido):
    with socket.create_connection(("deposito", 8000), 2) as s:
        s.sendall(json.dumps({"dono": EU, **pedido}).encode() + b"\n")
        return json.loads(s.makefile().readline())


token, renovado_em, gravar_em = None, 0.0, 0.0
print("No ar.")
while True:
    config, agora = ajustes.ler(), time.time()
    try:
        if token is None:
            token = chamar(acao="liderar", validade=config["validade"])["token"]
            if token:
                print(f"Sou o líder, com o token {token}.")
                renovado_em = gravar_em = agora
        elif agora >= renovado_em + config["renovar_a_cada"]:
            if chamar(acao="renovar", token=token, validade=config["validade"])["certo"]:
                renovado_em = agora
            else:
                print("Não sou mais o líder: a renovação foi negada.")
                token = None
        elif agora >= gravar_em:
            try:
                os.remove("/sinais/congelar")
                with open("/sinais/congelamentos", "a") as f:
                    f.write(f"{agora:.2f}\n")
                time.sleep(config["validade"] + 5)
            except FileNotFoundError:
                pass
            gravar_em = agora + 1
            if not chamar(acao="gravar", token=token)["certo"]:
                print("Não sou mais o líder: o depósito recusou a gravação.")
                token = None
    except (OSError, ValueError):
        pass  # o depósito está reiniciando
    time.sleep(0.1)
