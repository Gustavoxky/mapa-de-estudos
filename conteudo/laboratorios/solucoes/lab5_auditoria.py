import base64
import hashlib
import hmac
import ipaddress
import json
import os
from urllib.parse import urlparse


def ler_arquivo(base, nome):
    # Prefixo de texto aceitava /dados-secretos, e abspath nao segue links simbolicos.
    raiz = os.path.realpath(base)
    caminho = os.path.realpath(os.path.join(raiz, nome))
    if os.path.commonpath([raiz, caminho]) != raiz:
        raise PermissionError(nome)
    with open(caminho) as f:
        return f.read()


def destino_webhook(url, resolver):
    # Resolve UMA vez, valida TODOS os IPs e devolve o IP validado.
    u = urlparse(url)
    if u.scheme != "https" or not u.hostname:
        raise PermissionError(url)
    ips = [ipaddress.ip_address(i) for i in resolver(u.hostname)]
    ips = [getattr(i, "ipv4_mapped", None) or i for i in ips]
    if not ips or not all(i.is_global and not i.is_multicast for i in ips):
        raise PermissionError(url)
    return str(ips[0])


def _b64(s):
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def verificar_token(token, segredo, agora):
    # O servidor fixa o algoritmo, a comparacao e em tempo constante e exp e obrigatorio.
    try:
        cab, corpo, ass = token.split(".")
        esperado = hmac.new(segredo, (cab + "." + corpo).encode(), hashlib.sha256).digest()
        if not hmac.compare_digest(_b64(ass), esperado):
            raise PermissionError("assinatura")
        dados = json.loads(_b64(corpo))
        if json.loads(_b64(cab))["alg"] != "HS256" or dados["exp"] <= agora:
            raise PermissionError("invalido")
        return dados
    except (ValueError, KeyError, TypeError):
        raise PermissionError("malformado")


def baixar_exportacao(db, usuario, exportacao_id):
    # Gestor de outro cliente passava. Id inexistente responde igual a proibido.
    e = db["exportacoes"].get(exportacao_id)
    if e and e["cliente"] == usuario["cliente"] and (
            usuario["id"] == e["dono"] or usuario["papel"] == "gestor"):
        return e["conteudo"]
    raise PermissionError(exportacao_id)


def resgatar_cupom(loja, codigo):
    # Ler e depois gravar permitia usos simultaneos do mesmo saldo.
    while True:
        n = loja.ler(codigo)
        if n <= 0:
            return False
        if loja.trocar_se(codigo, n, n - 1):
            return True
