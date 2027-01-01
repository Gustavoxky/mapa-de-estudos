"""O mínimo do protocolo DNS, pela porta 53: uma pergunta por um endereço IPv4 e uma resposta com validade (TTL)."""
import random, socket, struct


def perguntar(nome, servidor="dns"):
    n = random.randrange(65536)
    partes = b"".join(bytes([len(p)]) + p.encode() for p in nome.split(".")) + b"\0"
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        s.settimeout(1)
        s.sendto(struct.pack("!6H", n, 0x0100, 1, 0, 0, 0) + partes + struct.pack("!2H", 1, 1), (servidor, 53))
        r = s.recv(512)
    if struct.unpack("!H", r[:2])[0] != n or struct.unpack("!H", r[6:8])[0] == 0:
        raise OSError(f"{nome} não existe")
    ttl, _, ip = struct.unpack("!IH4s", r[-10:])
    return socket.inet_ntoa(ip), ttl


def responder(pergunta, procurar):
    nome, i = [], 12
    while pergunta[i]:
        nome.append(pergunta[i + 1:i + 1 + pergunta[i]].decode())
        i += 1 + pergunta[i]
    achou = procurar(".".join(nome))
    cabeca = pergunta[:2] + struct.pack("!5H", 0x8580 if achou else 0x8583, 1, int(bool(achou)), 0, 0) + pergunta[12:i + 5]
    return cabeca + (struct.pack("!3HIH", 0xC00C, 1, 1, achou[1], 4) + socket.inet_aton(achou[0]) if achou else b"")
