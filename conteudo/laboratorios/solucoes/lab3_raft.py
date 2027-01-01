class No:
    def __init__(self, id, pares, persistente, enviar, rng):
        self.id, self.pares, self.p = id, pares, persistente
        self.enviar, self.rng = enviar, rng
        self.papel, self.commit, self.aplicados = "seguidor", 0, []
        self.votos, self.prox, self.conf = set(), {}, {}
        self._zerar()

    def _zerar(self):
        self.relogio, self.limite = 0, self.rng.randint(15, 30)

    def _termo_em(self, i):
        return self.p["log"][i - 1][0] if i else 0

    def _novo_termo(self, termo):
        self.p["termo"], self.p["voto"], self.papel = termo, None, "seguidor"

    def tick(self):
        self.relogio += 1
        if self.papel == "lider":
            if self.relogio >= 3:
                self.relogio = 0
                self._replicar()
        elif self.relogio >= self.limite:
            self._novo_termo(self.p["termo"] + 1)
            self.papel, self.p["voto"], self.votos = "candidato", self.id, {self.id}
            self._zerar()
            n = len(self.p["log"])
            for q in self.pares:
                self.enviar(q, {"tipo": "pedir_voto", "termo": self.p["termo"],
                                "ult_indice": n, "ult_termo": self._termo_em(n)})

    def _replicar(self):
        for q in self.pares:
            ant = self.prox[q] - 1
            self.enviar(q, {"tipo": "anexar", "termo": self.p["termo"], "ant_indice": ant,
                            "ant_termo": self._termo_em(ant),
                            "entradas": self.p["log"][ant:], "commit": self.commit})

    def propor(self, comando):
        if self.papel != "lider":
            return False
        self.p["log"].append((self.p["termo"], comando))
        self._replicar()
        return True

    def _avancar(self, n):
        while self.commit < n:
            self.commit += 1
            self.aplicados.append(self.p["log"][self.commit - 1][1])

    def receber(self, de, m):
        if m["termo"] > self.p["termo"]:
            self._novo_termo(m["termo"])
        getattr(self, "_" + m["tipo"])(de, m, m["termo"] == self.p["termo"])

    def _pedir_voto(self, de, m, atual):
        n = len(self.p["log"])
        em_dia = (m["ult_termo"], m["ult_indice"]) >= (self._termo_em(n), n)
        ok = atual and em_dia and self.p["voto"] in (None, de)
        if ok:
            self.p["voto"] = de
            self._zerar()
        self.enviar(de, {"tipo": "voto", "termo": self.p["termo"], "concedido": ok})

    def _voto(self, de, m, atual):
        if not (atual and m["concedido"] and self.papel == "candidato"):
            return
        self.votos.add(de)
        if 2 * len(self.votos) > len(self.pares) + 1:
            self.papel, self.relogio = "lider", 0
            self.prox = {q: len(self.p["log"]) + 1 for q in self.pares}
            self.conf = {q: 0 for q in self.pares}
            self._replicar()

    def _anexar(self, de, m, atual):
        r = {"tipo": "anexado", "termo": self.p["termo"], "ok": False, "indice": 0}
        if atual:
            self.papel = "seguidor"
            self._zerar()
            log, ant = self.p["log"], m["ant_indice"]
            if ant <= len(log) and self._termo_em(ant) == m["ant_termo"]:
                for i, e in enumerate(m["entradas"], ant):
                    if i < len(log) and log[i][0] != e[0]:
                        del log[i:]       # apaga so em conflito real
                    if i >= len(log):
                        log.append(tuple(e))
                r["ok"], r["indice"] = True, ant + len(m["entradas"])
                self._avancar(min(m["commit"], r["indice"]))
        self.enviar(de, r)

    def _anexado(self, de, m, atual):
        if not atual or self.papel != "lider":
            return
        if not m["ok"]:
            self.prox[de] = max(self.conf[de] + 1, self.prox[de] - 1)
            return
        self.conf[de] = max(self.conf[de], m["indice"])
        self.prox[de] = self.conf[de] + 1
        n = sorted(list(self.conf.values()) + [len(self.p["log"])])[len(self.pares) // 2]
        if n > self.commit and self._termo_em(n) == self.p["termo"]:
            self._avancar(n)              # secao 5.4.2 do artigo
