"""Dados do laboratorio 10: documentos de uma empresa ficticia, um "modelo de vetores" e perguntas."""
import math
import re
import unicodedata

TODOS = {"todos"}


def _d(id, titulo, texto, grupos=TODOS, vigente=True):
    return {"id": id, "titulo": titulo, "texto": texto.strip(), "grupos": set(grupos), "vigente": vigente}


DOCUMENTOS = [
    _d("viagem", "Reembolso de viagem", """
## Prazo
O pedido deve ser enviado em ate 30 dias corridos.
## Limites
Hospedagem ate R$ 450 por noite. Alimentacao ate R$ 120 por dia.
## Comprovantes
Envie a nota fiscal de cada despesa. Recibo escrito a mao nao e aceito."""),
    _d("viagem-2023", "Reembolso de viagem", """
## Prazo
O pedido deve ser enviado em ate 60 dias corridos.
## Limites
Hospedagem ate R$ 300 por noite. Alimentacao ate R$ 80 por dia.""", vigente=False),
    _d("curso", "Reembolso de curso", """
## Prazo
O pedido deve ser enviado em ate 90 dias apos a conclusao.
## Limites
A empresa paga 70% do valor, ate R$ 5.000 por ano.
## Permanencia
Quem sair em menos de 12 meses devolve o valor de forma proporcional."""),
    _d("remoto", "Teletrabalho", """
## Frequencia
Sao permitidos tres dias remotos por semana, combinados com a lideranca.
## Equipamento
A empresa fornece notebook, monitor e cadeira. A internet e por conta do funcionario.
## Exterior
Atuar de fora do pais exige aprovacao do juridico com 45 dias de antecedencia."""),
    _d("ferias", "Ferias", """
## Solicitacao
Peca com 40 dias de antecedencia pelo portal.
## Divisao
Podem ser divididas em ate tres periodos, um deles de no minimo 14 dias.
## Venda
E possivel converter um terco em dinheiro."""),
    _d("licencas", "Licencas", """
## Maternidade
Sao 180 dias para a mae, contados do parto ou da alta.
## Paternidade
Sao 20 dias para o pai.
## Luto
Sao cinco dias pela morte de familiar proximo."""),
    _d("saude", "Plano medico", """
## Cobertura
Consultas, exames e internacao em todo o pais.
## Dependentes
Conjuge e filhos ate 24 anos podem ser incluidos sem custo.
## Coparticipacao
O funcionario paga 20% de cada consulta, com teto de R$ 60."""),
    _d("senhas", "Acesso e senhas", """
## Regras
Use no minimo 14 caracteres. A troca so e exigida em caso de vazamento.
## Bloqueio
Apos cinco tentativas a conta trava por 15 minutos.
## Segundo fator
E obrigatorio para todos os sistemas."""),
    _d("notas", "Erros na emissao de notas", """
## NF-204
O cadastro do cliente esta sem inscricao estadual. Corrija o cadastro e reenvie.
## NF-205
A aliquota nao corresponde ao estado. Abra chamado para o fiscal.
## NF-310
O certificado digital venceu. Procure a infraestrutura.
## NF-318
O servico da prefeitura esta fora. Tente de novo em uma hora.
## NF-402
O numero ja foi usado. Gere outro e reenvie.
## NF-407
O valor do frete esta negativo. Corrija o pedido."""),
    _d("salarios", "Faixas salariais", """
## Analista
De R$ 6.000 a R$ 9.500.
## Gerente
De R$ 14.000 a R$ 21.000.
## Reajuste
A revisao acontece em marco, com base no desempenho.""", grupos={"rh"}),
    _d("aquisicao", "Projeto Ipe", """
## Situacao
A compra da concorrente sera anunciada em agosto.
## Sigilo
Nao comente com ninguem fora da diretoria.""", grupos={"diretoria"}),
    _d("compras", "Compras e fornecedores", """
## Alcada
Gerentes aprovam ate R$ 20.000. Acima disso, a diretoria decide.
## Cotacoes
Sao exigidas tres propostas acima de R$ 5.000.
## Presentes
Brindes de fornecedores so podem ser aceitos ate R$ 200."""),
    _d("incidentes", "Incidentes de seguranca", """
## Aviso
Comunique o time em ate uma hora pelo canal de plantao.
## Notebook perdido
Avise na hora para que os dados sejam apagados a distancia.
## Mensagem suspeita
Nao clique. Encaminhe para o time de seguranca."""),
]

# (pergunta, grupos de quem pergunta, documento e secao corretos)
PERGUNTAS = [
    ("qual o prazo para pedir reembolso de viagem", {"todos"}, ("viagem", "Prazo")),
    ("qual o prazo para pedir reembolso de curso", {"todos"}, ("curso", "Prazo")),
    ("quantos dias posso trabalhar de casa", {"todos"}, ("remoto", "Frequencia")),
    ("apareceu o erro NF-205", {"todos"}, ("notas", "NF-205")),
    ("quanto posso gastar com hotel", {"todos"}, ("viagem", "Limites")),
    ("roubaram meu laptop", {"todos"}, ("incidentes", "Notebook perdido")),
    ("quanto ganha um gerente", {"todos", "rh"}, ("salarios", "Gerente")),
    ("licenca paternidade quantos dias", {"todos"}, ("licencas", "Paternidade")),
    ("posso vender minhas ferias", {"todos"}, ("ferias", "Venda")),
    ("minha conta bloqueou", {"todos"}, ("senhas", "Bloqueio")),
]

_CONCEITOS = [s.split() for s in """
reembolso devolucao ressarcimento restituicao
viagem viajar
curso faculdade treinamento aula estudar pos-graduacao
prazo quando ate limite-de-tempo
hospedagem hotel pousada diaria
alimentacao comida refeicao almoco jantar comer
teletrabalho remoto remotos casa home-office
semana dias
notebook laptop computador
perdido roubaram roubo furto perdi sumiu
exterior pais fora estrangeiro
ferias descanso folga
venda vender converter dinheiro
divididas dividir periodos partes separar
maternidade mae gravida gestante parto bebe
paternidade pai
luto morte faleceu falecimento morreu
medico saude consulta consultas exames convenio
dependentes conjuge filhos esposa marido filho
coparticipacao paga pagar custo
senha senhas caracteres
bloqueio trava bloqueou bloqueada travou tentativas
fator autenticador celular token
salariais salario ganha ganhar remuneracao
gerente gerentes chefe
fornecedor fornecedores presente presentes brinde brindes
cotacoes propostas orcamentos orcamento
aprovam aprovar aprovacao alcada autoriza autorizar
suspeita estranho estranha phishing golpe
mensagem e-mail email
nota notas fiscal emissao erro erros
comprovantes recibo comprovante
permanencia sair demissao pedir-demissao saida devolve
equipamento cadeira monitor
""".strip().split("\n")]
_INDICE = {p: i for i, linha in enumerate(_CONCEITOS) for p in linha}


def limpar(texto):
    t = unicodedata.normalize("NFD", texto.lower())
    return "".join(c for c in t if unicodedata.category(c) != "Mn")


def vetorizar(texto):
    """Imita um modelo de vetores: junta sinonimos e NAO distingue codigos como NF-204 e NF-205."""
    v = [0.0] * (len(_CONCEITOS) + 1)
    for p in re.findall(r"[\w-]+", limpar(texto)):
        if p in _INDICE:
            v[_INDICE[p]] += 1
        elif re.fullmatch(r"[a-z]+-\d+", p):
            v[-1] += 1
    n = math.sqrt(sum(x * x for x in v))
    return [x / n for x in v] if n else v
