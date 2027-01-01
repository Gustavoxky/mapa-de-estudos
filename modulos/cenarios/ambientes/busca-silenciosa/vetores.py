"""Os documentos e o modelo simulado que transforma texto em vetor. Cada versão do modelo usa um espaço próprio:
os vetores têm o mesmo tamanho, e compará-los entre versões não dá erro nenhum. Só não significa nada."""
import functools, math, random

VERBOS = "trocar cancelar emitir recuperar atualizar bloquear contestar parcelar transferir renovar exportar agendar".split()
COISAS = "senha fatura cartão contrato endereço pedido reembolso assinatura boleto cadastro".split()
LUGARS = "aplicativo site telefone loja caixa chat".split()
TAMANHO = 64


def documentos():
    todos = [(v, c, l) for v in VERBOS for c in COISAS for l in LUGARS]
    return {i: f"Como {v} {c} pelo {l}" for i, (v, c, l) in enumerate(random.Random(7).sample(todos, 300), 1)}


def pergunta(documento):
    _, verbo, coisa, _, lugar = documento.split()
    return f"preciso {verbo} {coisa} usando {lugar}"


@functools.cache
def da_palavra(palavra, versao):
    if versao == "v3":  # é mais barato, e por isso confunde muitas palavras entre si
        palavra = sum(map(ord, palavra)) % 3
    r = random.Random(f"{versao}:{palavra}")
    return [r.gauss(0, 1) for _ in range(TAMANHO)]


def vetor(texto, versao):
    soma = [sum(x) for x in zip(*(da_palavra(p, versao) for p in texto.lower().split() if p not in ("como", "pelo", "preciso", "usando")))]
    tamanho = math.sqrt(sum(x * x for x in soma)) or 1
    return [round(x / tamanho, 5) for x in soma]


def procurar(texto, versao, indice, quantos=5):
    v = vetor(texto, versao)
    notas = sorted(((sum(a * b for a, b in zip(v, w)), int(i)) for i, w in indice.items()), reverse=True)
    return [(i, round(n, 3)) for n, i in notas[:quantos]]


def acerto(versao, indice, docs, quantas=100):
    """De quantas perguntas do gabarito o documento certo aparece entre os 5 primeiros."""
    amostra = random.Random(11).sample(sorted(docs), quantas)
    return sum(i in [d for d, _ in procurar(pergunta(docs[i]), versao, indice)] for i in amostra) / quantas
