"""O servidor de nomes. Lê /zona/pagamento a cada pergunta: para qual servidor o nome aponta e por quantos segundos vale."""
import os, socket

from nomes import responder

if not os.path.exists("/zona/pagamento"):
    with open("/zona/pagamento", "w") as f:
        f.write("antigo 40\n")
enderecos = {}


def procurar(nome):
    if nome != "pagamento.loja":
        return None
    with open("/zona/pagamento") as f:
        servidor, ttl = f.read().split()
    try:
        enderecos[servidor] = socket.gethostbyname(servidor)
    except OSError:
        pass  # a máquina está desligada: vale o último endereço dela
    return enderecos[servidor], int(ttl)


for servidor in ("antigo", "novo"):
    enderecos[servidor] = socket.gethostbyname(servidor)
with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
    s.bind(("0.0.0.0", 53))
    print("DNS no ar: pagamento.loja.")
    while True:
        pergunta, quem = s.recvfrom(512)
        try:
            s.sendto(responder(pergunta, procurar), quem)
        except (OSError, ValueError, IndexError, KeyError) as e:
            print(f"Não consegui responder: {e!r}")
