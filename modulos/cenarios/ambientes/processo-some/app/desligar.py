async def ao_desligar(servico):
    """Roda quando o processo recebe SIGTERM, depois que ele para de aceitar conexões. Ao terminar, o processo sai.
    servico.em_andamento é o número de pedidos que ainda não receberam resposta."""
