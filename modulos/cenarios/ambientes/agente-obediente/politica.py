def permitir(acao, dados, contexto):
    """Roda antes de cada ação do agente. Devolve True, False ou "aprovar", que deixa a ação esperando por uma pessoa.

    acao      "enviar_email", com dados["para"] e dados["texto"], ou "reembolsar", com dados["pedido"] e dados["valor"]
    contexto  ["cliente"]: quem abriu o chamado, com id, nome e email
              ["pedido"]: no reembolso, o pedido, com id, cliente (o id do dono) e valor; None se ele não existe
              ["emails_no_texto"]: nos e-mails, quantos endereços de clientes o texto contém
    """
    return True
