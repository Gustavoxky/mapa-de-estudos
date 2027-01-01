"""O login não é o assunto deste cenário: cada conta tem uma sessão fixa, que só vale aqui dentro."""
import hashlib


def sessao(conta):
    return hashlib.sha256(f"cenario:{conta}".encode()).hexdigest()[:16]


CONTAS = {sessao(c): c for c in [*map(str, range(1, 201)), "atendimento"]}
