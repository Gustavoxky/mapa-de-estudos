"""Lab 10: busca em documentos, com avaliacao. Os dados estao em dados_lab10.py.

Um documento: {"id", "titulo", "texto", "grupos", "vigente"}. O texto tem secoes "## Nome".
Um trecho:    {"doc": id, "secao": nome, "texto": o que o modelo de linguagem leria}.
"""


def dividir(documento):
    """Um trecho por secao. O texto do trecho deve fazer sentido SOZINHO e conter o corpo da secao."""
    raise NotImplementedError


class Buscador:
    def __init__(self, documentos, vetorizar):
        """vetorizar(texto) -> lista de numeros com comprimento 1, ou so zeros."""
        raise NotImplementedError

    def buscar(self, pergunta, grupos, k=3):
        """Ate k trechos, do melhor para o pior. So de documentos vigentes que tenham
        ao menos um grupo em comum com quem pergunta."""
        raise NotImplementedError


def revocacao(resultados, certos, k):
    """resultados: uma lista de respostas por pergunta. certos: a resposta correta de cada uma.
    Proporcao de perguntas com a certa entre as k primeiras."""
    raise NotImplementedError


def posicao_reciproca(resultados, certos):
    """Media de 1 / posicao da certa; 0 quando ela nao aparece."""
    raise NotImplementedError


def teste_pareado(a, b):
    """a, b: listas de True/False das versoes A e B, nos MESMOS casos. Chance de ver um
    desequilibrio ao menos tao grande se as versoes fossem equivalentes: teste do sinal,
    exato e bilateral, so nos casos em que discordam. Sem discordancia, 1.0."""
    raise NotImplementedError


def validar_juiz(juiz, pessoa):
    """Listas de True (resposta boa) / False. Devolve (das boas segundo a pessoa, fracao que
    o juiz aprovou; das ruins, fracao que o juiz reprovou). None se nao houver casos."""
    raise NotImplementedError
