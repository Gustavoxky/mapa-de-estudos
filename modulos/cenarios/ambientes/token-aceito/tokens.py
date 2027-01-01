"""Tokens no formato JWT: cabeçalho, dados e assinatura, em base64, separados por pontos."""
import base64, hashlib, hmac, json


def b64(dados):
    return base64.urlsafe_b64encode(dados).rstrip(b"=").decode()


def abrir(parte):
    """O JSON de dentro de uma parte."""
    return json.loads(base64.urlsafe_b64decode(parte + "=" * (-len(parte) % 4)))


def assinar(texto, chave):
    return b64(hmac.new(chave, texto.encode(), hashlib.sha256).digest())


def criar(dados, chave, alg="HS256"):
    texto = ".".join(b64(json.dumps(p).encode()) for p in ({"alg": alg, "typ": "JWT"}, dados))
    return f"{texto}.{assinar(texto, chave) if chave is not None else ''}"
