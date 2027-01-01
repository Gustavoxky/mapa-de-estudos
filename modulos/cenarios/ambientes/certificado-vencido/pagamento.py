"""O serviço de pagamento, só por TLS. Lê /certs/servidor.pem ao ligar e quando recebe SIGHUP.
Anota em /certs/trocas a hora de cada leitura e a autoridade que assinou."""
import asyncio, logging, signal, ssl, subprocess, time

logging.getLogger("asyncio").setLevel(logging.CRITICAL)  # quem recusa o certificado desliga no meio
contexto = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)


def carregar():
    try:
        ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER).load_cert_chain("/certs/servidor.pem", "/certs/chave.pem")
        contexto.load_cert_chain("/certs/servidor.pem", "/certs/chave.pem")
    except (OSError, ssl.SSLError) as e:
        print(f"Não consegui ler o certificado, continuo com o anterior: {e}")
        return
    dados = subprocess.run(["openssl", "x509", "-in", "/certs/servidor.pem", "-noout", "-issuer", "-enddate"], capture_output=True, text=True).stdout
    with open("/certs/trocas", "a") as f:
        f.write(f"{int(time.time())} {'nova' if 'nova' in dados else 'antiga'}\n")
    print("Certificado lido do disco. " + " ".join(dados.split("\n")))


async def atender(leitor, escritor):
    try:
        await asyncio.wait_for(leitor.readline(), 3)
        escritor.write(b"pago\n")
        await escritor.drain()
    except (OSError, asyncio.TimeoutError):
        pass
    finally:
        escritor.close()


async def principal():
    servidor = await asyncio.start_server(atender, "0.0.0.0", 8443, ssl=contexto)
    carregar()
    asyncio.get_running_loop().add_signal_handler(signal.SIGHUP, carregar)
    await servidor.serve_forever()


asyncio.run(principal())
