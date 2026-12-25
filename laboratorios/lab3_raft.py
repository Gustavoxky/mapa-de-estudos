"""Lab 3: consenso Raft. Implemente No.

persistente: dict {"termo": 0, "voto": None, "log": []}; e a UNICA coisa que
sobrevive a uma queda. log guarda tuplas (termo, comando); indices comecam em 1.
enviar(destino, mensagem) usa a rede, que perde, atrasa, duplica e reordena.

Mensagens (use exatamente estes campos):
 {"tipo": "pedir_voto", "termo", "ult_indice", "ult_termo"}
 {"tipo": "voto", "termo", "concedido"}
 {"tipo": "anexar", "termo", "ant_indice", "ant_termo", "entradas", "commit"}
 {"tipo": "anexado", "termo", "ok", "indice"}   indice: ultimo confirmado, se ok
Sugestao: eleicao apos 15 a 30 ticks sorteados com rng; batimento a cada 3.
"""


class No:
    def __init__(self, id, pares, persistente, enviar, rng):
        self.id, self.pares, self.p = id, pares, persistente
        self.enviar, self.rng = enviar, rng
        self.papel = "seguidor"   # "seguidor" | "candidato" | "lider"
        self.commit = 0
        self.aplicados = []       # comandos confirmados, em ordem

    def tick(self):
        raise NotImplementedError

    def receber(self, de, msg):
        raise NotImplementedError

    def propor(self, comando):
        """True se este no e lider e anexou o comando ao log; senao, False."""
        raise NotImplementedError
