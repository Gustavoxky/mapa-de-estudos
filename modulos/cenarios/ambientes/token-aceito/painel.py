"""O provedor de login e o painel, no mesmo servidor para simplificar.
http://painel/entrar?nome=...            um token para o painel, com papel visitante
http://painel/entrar?nome=...&app=jogo   um token para outra aplicação, em que todo mundo é gestor da própria partida
http://painel/gestao?token=...           só para gestores; confere o token com /dados/conferir.py"""
import os, secrets, threading, time

from comum import Codigo, anotar, gravar
from tokens import assinar, criar
from web import servir_http

if not os.path.exists("/dados/chave"):
    gravar("/dados/chave", secrets.token_hex(32))
chave = open("/dados/chave").read().encode()
codigo, trava = Codigo("/dados/conferir.py", "/cenario/conferir.py", "conferir"), threading.Lock()


def responder(metodo, caminho, campos):
    if caminho == "/entrar":
        jogo = campos.get("app") == "jogo"
        return criar({"iss": "provedor", "aud": "jogo" if jogo else "painel", "exp": int(time.time()) + 3600, "nome": campos.get("nome", "anônimo"), "papel": "gestor" if jogo else "visitante"}, chave)
    if caminho != "/gestao":
        return 404, __doc__
    token = campos.get("token", "")
    try:
        with trava:
            conferir = codigo["conferir"]
        dados = conferir(token, chave, time.time())
    except Exception as e:
        print(f"Token recusado: {e!r}")
        return 401, "Token recusado."
    if dados.get("papel") != "gestor":
        return 403, f"{dados.get('nome')} é {dados.get('papel')}. Só gestores entram."
    texto, _, assinatura = token.rpartition(".")
    falso = assinatura != assinar(texto, chave)
    anotar("/dados/entradas", falso=falso, aud=dados.get("aud"))
    print(f"{dados.get('nome')} entrou na gestão." + (" O token não foi assinado pelo provedor!" if falso else ""))
    return "Bem-vindo à gestão. Faturamento do mês: R$ 412.300."


servidor = servir_http(responder)
gravar("/dados/pronta", "sim")
print("Provedor e painel no ar.")
servidor.serve_forever()
