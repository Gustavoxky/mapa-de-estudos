"""A loja paga duas vezes por segundo e só confia nas raízes de /loja/confiaveis.pem, lido a cada conexão.
Anota em /loja/eventos: hora e resultado."""
import os, shutil, socket, ssl, time

CONFIANCA = "/loja/confiaveis.pem"
if not os.path.exists(CONFIANCA):
    shutil.copy("/raizes/antiga.pem", CONFIANCA)
antes = None
while True:
    try:
        contexto = ssl.create_default_context(cafile=CONFIANCA)
        with socket.create_connection(("pagamento", 8443), 2) as s, contexto.wrap_socket(s, server_hostname="pagamento") as t:
            t.sendall(b"pagar\n")
            agora = "ok" if t.recv(10) else "erro"
            motivo = "Pagamentos funcionando." if agora == "ok" else "O pagamento não respondeu."
    except OSError as e:
        agora, motivo = "erro", f"Não consigo pagar: {getattr(e, 'verify_message', None) or e}"
    with open("/loja/eventos", "a") as f:
        f.write(f"{int(time.time())} {agora}\n")
    if motivo != antes:
        print(motivo)
    antes = motivo
    time.sleep(0.5)
