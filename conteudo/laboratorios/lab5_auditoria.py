"""Lab 5: auditoria. Este codigo passou em uma revisao apressada.

Cada funcao tem ao menos uma falha de seguranca. Encontre, explique a causa
e corrija sem quebrar o uso legitimo. Tente achar todas ANTES de rodar os testes.
"""
import base64
import hashlib
import hmac
import ipaddress
import json
import os
from urllib.parse import urlparse


def ler_arquivo(base, nome):
    """Le um arquivo que precisa estar dentro de base. Senao, PermissionError."""
    caminho = os.path.abspath(os.path.join(base, nome))
    if not caminho.startswith(os.path.abspath(base)):
        raise PermissionError(nome)
    with open(caminho) as f:
        return f.read()


def destino_webhook(url, resolver):
    """Valida a URL de um webhook e devolve o IP (str) ao qual conectar.

    resolver(host) -> lista de IPs. Destino interno: PermissionError.
    """
    u = urlparse(url)
    if u.hostname in ("localhost", "127.0.0.1", "169.254.169.254"):
        raise PermissionError(url)
    if ipaddress.ip_address(resolver(u.hostname)[0]).is_loopback:
        raise PermissionError(url)
    return resolver(u.hostname)[0]


def _b64(s):
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def verificar_token(token, segredo, agora):
    """Token cabecalho.corpo.assinatura (HS256). Devolve o corpo ou PermissionError."""
    cab, corpo, ass = token.split(".")
    dados = json.loads(_b64(corpo))
    if json.loads(_b64(cab)).get("alg") == "HS256":
        esperado = hmac.new(segredo, (cab + "." + corpo).encode(), hashlib.sha256).digest()
        if _b64(ass) != esperado:
            raise PermissionError("assinatura")
    if "exp" in dados and dados["exp"] < agora:
        raise PermissionError("expirado")
    return dados


def baixar_exportacao(db, usuario, exportacao_id):
    """db["exportacoes"][id] = {"dono", "cliente", "conteudo"}; usuario = {"id", "cliente", "papel"}.

    Pode baixar: o dono, ou um "gestor" do MESMO cliente. Senao, PermissionError.
    """
    e = db["exportacoes"][exportacao_id]
    if usuario["papel"] == "gestor" or usuario["id"] == e["dono"]:
        return e["conteudo"]
    raise PermissionError(exportacao_id)


def resgatar_cupom(loja, codigo):
    """Resgata um uso do cupom. True se conseguiu.

    loja.ler(codigo) -> usos restantes
    loja.gravar(codigo, n)
    loja.trocar_se(codigo, esperado, novo) -> bool, atomico
    """
    restantes = loja.ler(codigo)
    if restantes <= 0:
        return False
    loja.gravar(codigo, restantes - 1)
    return True
