import json


def interpretar(resposta):
    """Tira a categoria do texto que o modelo devolveu. Um erro aqui faz o chamado cair em "outros"."""
    return json.loads(resposta)["categoria"]
