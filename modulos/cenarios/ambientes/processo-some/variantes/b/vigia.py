"""A cada 18 segundos, pede um recibo. Se ele não vem no prazo de vigia.conf, encerra o serviço, e o supervisor liga outro."""
import os, signal, socket, time

while True:
    time.sleep(18)
    with open("/app/vigia.conf") as f:
        prazo = float(f.read().split("=")[1])
    try:
        with socket.create_connection(("127.0.0.1", 8000), prazo) as s:
            s.sendall(b"1\n")
            if s.recv(16):
                continue
    except ConnectionRefusedError:
        continue  # ainda está ligando
    except OSError:
        pass
    with open("/app/pid") as f:
        pid = int(f.read())
    with open("/app/vigia.log", "a") as f:
        f.write(f"{int(time.time())} processo {pid} sem resposta em {prazo} s: encerrado\n")
    try:
        os.kill(pid, signal.SIGKILL)
    except ProcessLookupError:
        pass
