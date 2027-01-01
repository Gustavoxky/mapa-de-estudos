"""Monta e publica a aplicação a cada 5 segundos: lê /dados/requisitos.txt, baixa cada pacote e roda a instalação dele.
Uma linha pode ser "nome", que pega a versão mais nova, "nome==versão" ou "nome==versão sha256:..."."""
import hashlib, json, os, subprocess, sys, time

from comum import Codigo, anotar, gravar
from web import pedir

ambiente = Codigo("/dados/ambiente.py", "/cenario/ambiente.py", "para_instalar")


class Falha(Exception):
    pass


def baixar(nome, versao):
    codigo, _, texto = pedir("registro/baixar", nome=nome, versao=versao)
    if codigo != 200:
        raise Falha(f"{nome} {versao} não existe no registro")
    return texto


def resumo(texto):
    return "sha256:" + hashlib.sha256(texto.encode()).hexdigest()


def ler_requisitos():
    with open("/dados/requisitos.txt") as f:
        for linha in f:
            if linha.strip():
                pedido, *conta = linha.split()
                nome, _, versao = pedido.partition("==")
                yield nome, versao or None, conta[0] if conta else None


def montar():
    indice, instalado = json.loads(pedir("registro/indice")[2]), {}
    baixados = []
    for nome, versao, conta in ler_requisitos():  # confere tudo antes de rodar qualquer coisa
        if nome not in indice:
            raise Falha(f"o pacote {nome} não existe")
        versao = versao or max(indice[nome], key=lambda v: tuple(map(int, v.split("."))))
        texto = baixar(nome, versao)
        if conta and conta != resumo(texto):
            raise Falha(f"o conteúdo de {nome} {versao} não confere com o sha256")
        baixados.append((nome, versao, texto))
    for nome, versao, texto in baixados:
        variaveis = {k: str(v) for k, v in ambiente["para_instalar"](dict(os.environ)).items()}
        r = subprocess.run([sys.executable, "-c", texto], env=variaveis, capture_output=True, text=True, timeout=10)
        if r.returncode:
            raise Falha(f"a instalação de {nome} falhou: {r.stderr.strip().splitlines()[-1]}")
        instalado[nome] = versao
    gravar("/dados/instalado", instalado)
    if not os.environ.get("TOKEN_DE_PUBLICACAO"):
        raise Falha("falta o token para publicar")


if __name__ == "__main__":
    if not os.path.exists("/dados/requisitos.txt"):
        gravar("/dados/requisitos.txt", "\n".join(json.loads(pedir("registro/indice")[2])) + "\n")
    print("Montagem no ar: uma a cada 5 segundos.")
    antes = None
    while True:
        inicio, motivo = time.time(), None
        try:
            montar()
        except Exception as e:
            motivo = str(e) or repr(e)
        anotar("/dados/montagens", inicio=inicio, ok=motivo is None, conta=bool(motivo and "sha256" in motivo))
        texto = f"Montagem recusada: {motivo}." if motivo else "Montagem publicada."
        if texto != antes:
            print(texto)
        antes = texto
        time.sleep(5)
