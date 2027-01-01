"""Paga 4 vezes por segundo em pagamento.loja. Guarda a resposta do DNS pelo tempo que ela vale.
A loja1 abre uma conexão para cada pagamento. A loja2 reaproveita a conexão, para ganhar tempo,
e só a troca quando ela cai ou passa da idade máxima de /contas/idade (0 é nunca).
Anota em /contas/<loja>: hora, resultado e quem atendeu."""
import socket, time

from nomes import perguntar

EU = socket.gethostname()
ip, vence, conexao, aberta_em, antes = None, 0.0, None, 0.0, None


def idade_maxima():
    if EU == "loja1":
        return 0.001
    try:
        with open("/contas/idade") as f:
            return int(f.read())
    except (FileNotFoundError, ValueError):
        return 0


while True:
    agora, quem = time.time(), "-"
    try:
        idade = idade_maxima()
        if conexao and idade and agora - aberta_em >= idade:
            conexao.close()
            conexao = None
        if not conexao:
            if agora >= vence:
                ip, ttl = perguntar("pagamento.loja")
                vence = agora + ttl
            conexao, aberta_em = socket.create_connection((ip, 8000), 1), agora
        conexao.sendall(b"pagar\n")
        quem = conexao.recv(50).decode().strip()
        if not quem:
            raise ConnectionError("o servidor fechou a conexão")
        motivo = f"Pagando no servidor {quem}."
    except OSError as e:
        quem, motivo = "-", f"Não consigo pagar em {ip}: {e}"
        if conexao:
            conexao.close()
        conexao = None
    with open(f"/contas/{EU}", "a") as f:
        f.write(f"{time.time():.2f} {'erro' if quem == '-' else 'ok'} {quem}\n")
    if motivo != antes:
        print(motivo)
    antes = motivo
    time.sleep(0.25)
