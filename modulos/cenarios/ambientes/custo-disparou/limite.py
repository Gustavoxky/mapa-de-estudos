def pode_chamar(cliente, gasto_hoje, passo, repetidas):
    """Roda antes de cada chamada ao modelo. Se devolver False, a tarefa para e vai para uma pessoa.

    gasto_hoje  quanto este cliente já gastou hoje, em dólares
    passo       quantas chamadas esta tarefa já fez
    repetidas   quantas vezes seguidas o agente pediu a mesma ação, com os mesmos dados
    """
    return True
