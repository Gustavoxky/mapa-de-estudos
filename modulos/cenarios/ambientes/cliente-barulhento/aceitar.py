def aceitar(cliente, esperando, total):
    """Roda quando uma tarefa chega. False recusa, com a resposta 429: tente mais tarde.

    esperando  quantas tarefas deste cliente já estão na fila
    total      quantas tarefas há na fila, somando todos; nela cabem 400
    """
    return total < 400
