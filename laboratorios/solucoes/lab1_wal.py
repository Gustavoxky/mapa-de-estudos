import json
import struct
import zlib


class KV:
    def __init__(self, disco):
        self.disco, self.dados = disco, {}
        b, i = disco.ler(), 0
        while i + 8 <= len(b):
            n, crc = struct.unpack_from(">II", b, i)
            corpo = b[i + 8:i + 8 + n]
            if n == 0 or len(corpo) < n or zlib.crc32(corpo) != crc:
                break
            self._memoria(json.loads(corpo))
            i += 8 + n
        if i < len(b):
            disco.truncar(i)      # senao, novos registros ficariam atras do lixo

    def _memoria(self, lote):
        for k, v in lote.items():
            if v is None:
                self.dados.pop(k, None)
            else:
                self.dados[k] = v

    def get(self, chave):
        return self.dados.get(chave)

    def aplicar(self, lote):
        corpo = json.dumps(lote).encode()
        self.disco.anexar(struct.pack(">II", len(corpo), zlib.crc32(corpo)) + corpo)
        self.disco.sincronizar()
        self._memoria(lote)       # so fica visivel depois de duravel
