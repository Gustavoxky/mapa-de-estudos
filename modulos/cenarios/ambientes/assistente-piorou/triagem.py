"""As categorias, os chamados e o modelo simulado, em duas versões que respondem de jeitos diferentes."""
import json, random

CATEGORIAS = {"cobranca": "fui cobrado errado", "entrega": "meu pedido não chegou", "cancelamento": "quero encerrar a assinatura", "troca": "o tamanho veio errado", "elogio": "adorei o atendimento"}
PESOS = {"cobranca": 30, "entrega": 34, "cancelamento": 9, "troca": 17, "elogio": 10}
ANTIGA, NOVA, APELIDO = "triagem-2026-06", "triagem-2026-11", "triagem-atual"


def chamado(sorte):
    return sorte.choices(list(PESOS), PESOS.values())[0]


def responder(versao, categoria, sorte):
    """A versão antiga responde só o JSON. A nova entende tão bem quanto ela, mas nos casos delicados explica antes de responder."""
    certa = categoria if sorte.random() < 0.97 else sorte.choice([c for c in CATEGORIAS if c != categoria])
    if versao == NOVA and certa == "cancelamento":
        return f"Esse cliente parece querer sair, então vale atenção.\n\n```json\n{json.dumps({'Categoria': certa.capitalize(), 'urgente': True}, indent=2)}\n```\nPosso ajudar com a resposta?"
    return json.dumps({"categoria": certa, "urgente": False})
