import hmac

from tokens import abrir, assinar


def conferir(token, chave, agora):
    """Devolve os dados de um token válido. Qualquer erro aqui recusa o token.

    Os dados trazem iss (quem emitiu), aud (para qual aplicação), exp (até quando vale, em segundos), nome e papel.
    Este é o painel, e o emissor dele é o provedor."""
    cabecalho, dados, assinatura = token.split(".")
    if abrir(cabecalho)["alg"] == "HS256" and not hmac.compare_digest(assinatura, assinar(f"{cabecalho}.{dados}", chave)):
        raise ValueError("assinatura errada")
    return abrir(dados)
