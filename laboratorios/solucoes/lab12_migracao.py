"""Lab 12, referencia: copia inicial e mudancas gravadas pela mesma regra de versao."""


class Migrador:
    def __init__(self, legado, novo, converter):
        self.legado, self.novo, self.converter = legado, novo, converter

    def _preparar(self, estado):
        estado.setdefault("registros", {})       # id -> {"versao", "valor", "situacao"}
        estado.setdefault("copiado_ate", None)
        estado.setdefault("copia_pronta", False)
        estado.setdefault("posicao", 0)

    def _gravar(self, estado, id, versao, dados):
        atual = estado["registros"].get(id)
        if atual and atual["versao"] >= versao:
            return                               # velho ou repetido: nunca volta atras
        valor, situacao = None, "excluido"       # a exclusao tambem guarda a versao
        if dados is not None:
            try:
                valor, situacao = self.converter(dados), "ok"
            except ValueError:
                situacao = "quarentena"
        estado["registros"][id] = {"versao": versao, "valor": valor, "situacao": situacao}

    def _estado(self):
        def ler(estado):
            self._preparar(estado)
            return estado
        return self.novo.transacao(ler)

    def _copiar(self, e, n):
        if e["copia_pronta"]:
            return
        pagina = self.legado.pagina(e["copiado_ate"] or 0, n)

        def f(estado):
            for id, versao, dados in pagina:
                self._gravar(estado, id, versao, dados)
            if pagina:                           # o marcador anda junto com os dados
                estado["copiado_ate"] = max(estado["copiado_ate"] or 0, pagina[-1][0])
            else:
                estado["copia_pronta"] = True
        self.novo.transacao(f)

    def _acompanhar(self, e, n):
        lote = self.legado.mudancas(e["posicao"], n)

        def f(estado):
            for posicao, id, versao, dados in lote:
                self._gravar(estado, id, versao, dados)
                estado["posicao"] = max(estado["posicao"], posicao)
        if lote:
            self.novo.transacao(f)
        return bool(lote)

    def passo(self, n=5):
        e = self._estado()
        self._copiar(e, n)
        return self._acompanhar(e, n) or not self._estado()["copia_pronta"]

    def obter(self, id):
        r = self._estado()["registros"].get(id)
        return r["valor"] if r and r["situacao"] == "ok" else None

    def quarentena(self):
        return sorted(i for i, r in self._estado()["registros"].items() if r["situacao"] == "quarentena")

    def comparar(self):
        registros, diferentes, vistos, depois = self._estado()["registros"], [], set(), 0
        while True:
            pagina = self.legado.pagina(depois, 100)
            if not pagina:
                break
            for id, _, dados in pagina:
                vistos.add(id)
                r = registros.get(id)
                try:
                    igual = bool(r) and r["situacao"] == "ok" and r["valor"] == self.converter(dados)
                except ValueError:
                    igual = False
                if not igual:
                    diferentes.append(id)
            depois = pagina[-1][0]
        sobrando = [i for i, r in registros.items() if r["situacao"] == "ok" and i not in vistos]
        return sorted(diferentes + sobrando)

    def cortar(self):
        self.legado.congelar()                   # sem isso, a comparacao mira um alvo movel
        try:
            while self.passo(100):
                pass
            igual = not self.comparar()
        except BaseException:
            self.legado.descongelar()
            raise
        if not igual:
            self.legado.descongelar()
        return igual
