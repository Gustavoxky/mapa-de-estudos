def pode_publicar(atual, candidata):
    """Decide se uma versão nova do modelo de vetores vai ao ar. Cada lado traz as medidas feitas com o mesmo gabarito:
    acerto (de 0 a 1), erros e latencia_ms."""
    return candidata["erros"] == 0 and candidata["latencia_ms"] <= atual["latencia_ms"] * 1.2
