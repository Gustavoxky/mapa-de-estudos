def montar(instrucoes, historico, pergunta, agora):
    """Monta o que vai para o modelo, na ordem. instrucoes é um texto longo e igual para todos; historico, a lista
    das mensagens anteriores da conversa; agora, a hora atual, que o modelo precisa saber."""
    return [f"Agora são {agora}.", instrucoes, *historico, pergunta]
