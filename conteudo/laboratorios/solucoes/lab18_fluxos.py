class Conflito(Exception):
    pass


class Temporario(Exception):
    pass


class Falhou(Exception):
    pass


class Divergiu(Exception):
    pass


class _Parar(BaseException):
    """Interrompe a funcao do fluxo. Nao herda de Exception, para o fluxo nao a engolir."""
    def __init__(self, motivo, valor=None):
        self.motivo, self.valor = motivo, valor


class _Contexto:
    """Entradas do diario:
      ("inicio", nome, entrada)   ("sinal", nome, valor, chave, instante)   ("fim", estado, valor)
      ("pede", n, tipo, nome, instante)     o comando n comecou; so para o que pode demorar
      ("tentou", n, instante)               uma tentativa do passo n falhou
      ("feito", n, tipo, nome, ok, valor)   o comando n terminou
    """
    def __init__(self, motor, id, entradas):
        self.motor, self.id, self.total, self.n = motor, id, len(entradas), 0
        self.pedidos, self.feitos, self.falhas, self.sinais, self.usados = {}, {}, {}, [], set()
        for e in entradas:
            if e[0] == "pede":
                self.pedidos[e[1]] = e[2:]
            elif e[0] == "tentou":
                self.falhas.setdefault(e[1], []).append(e[2])
            elif e[0] == "feito":
                self.feitos[e[1]] = e[2:]
                if e[2] == "sinal" and e[4]:
                    self.usados.add(e[5][0])
            elif e[0] == "sinal":
                self.sinais.append(e[1:])
        self.ultimo = max([-1, *self.pedidos, *self.feitos])

    def _gravar(self, item):
        self.motor.diario.anexar(self.id, self.total, item)
        self.total += 1

    def _conhecido(self, tipo, nome):
        """O que o diario tem na posicao atual, conferido. Avanca a posicao."""
        n, self.n = self.n, self.n + 1
        visto = self.feitos.get(n) or self.pedidos.get(n)
        if visto and tuple(visto[:2]) != (tipo, nome):
            raise _Parar("divergiu", f"no comando {n}, o diario tem {visto[:2]} e o codigo pede {(tipo, nome)}")
        return n, self.feitos.get(n)

    def _pedir(self, n, tipo, nome):
        """O instante em que o comando comecou, gravado na primeira vez."""
        if n not in self.pedidos:
            agora = self.motor.relogio()
            self._gravar(("pede", n, tipo, nome, agora))
            self.pedidos[n] = (tipo, nome, agora)
        return self.pedidos[n][2]

    def _concluir(self, n, tipo, nome, ok, valor):
        self._gravar(("feito", n, tipo, nome, ok, valor))
        return valor

    def passo(self, nome, efeito, tentativas=3, espera=10):
        n, feito = self._conhecido("passo", nome)
        if feito:
            if feito[2]:
                return feito[3]
            raise Falhou(feito[3])
        self._pedir(n, "passo", nome)
        while True:
            falhas = self.falhas.setdefault(n, [])
            if falhas:
                quando = falhas[-1] + espera * 2 ** (len(falhas) - 1)
                if self.motor.relogio() < quando:
                    raise _Parar("esperando", quando)
            try:
                valor = efeito(f"{self.id}/{n}")
            except Temporario as e:
                if len(falhas) + 1 < tentativas:
                    agora = self.motor.relogio()
                    self._gravar(("tentou", n, agora))
                    falhas.append(agora)
                    continue
                erro = str(e)
            except Exception as e:
                erro = str(e)
            else:
                return self._concluir(n, "passo", nome, True, valor)
            self._concluir(n, "passo", nome, False, erro)
            raise Falhou(erro)

    def agora(self):
        n, feito = self._conhecido("agora", None)
        return feito[3] if feito else self._concluir(n, "agora", None, True, self.motor.relogio())

    def dormir(self, segundos):
        n, feito = self._conhecido("dormir", None)
        if not feito:
            fim = self._pedir(n, "dormir", None) + segundos
            if self.motor.relogio() < fim:
                raise _Parar("esperando", fim)
            self._concluir(n, "dormir", None, True, None)

    def sinal(self, nome, prazo=None):
        n, feito = self._conhecido("sinal", nome)
        if feito:
            return feito[3][1] if feito[2] else None
        inicio = self._pedir(n, "sinal", nome)
        fim = None if prazo is None else inicio + prazo
        for nome_, valor, chave, chegou in self.sinais:
            if nome_ == nome and chave not in self.usados and (fim is None or chegou < fim):
                self._concluir(n, "sinal", nome, True, (chave, valor))
                self.usados.add(chave)
                return valor
        if fim is None or self.motor.relogio() < fim:
            raise _Parar("esperando", fim)
        self._concluir(n, "sinal", nome, False, None)

    def mudou(self, marca):
        visto = self.feitos.get(self.n)
        if visto and visto[:2] == ("marca", marca):
            self.n += 1
            return True
        if self.n <= self.ultimo:               # ja havia algo aqui antes de a marca existir
            return False
        n, self.n = self.n, self.n + 1
        self._concluir(n, "marca", marca, True, None)
        return True


class Motor:
    def __init__(self, diario, relogio, fluxos):
        self.diario, self.relogio, self.fluxos = diario, relogio, fluxos

    def iniciar(self, id, nome, entrada):
        while True:
            entradas = self.diario.ler(id)          # pode ja haver sinais: eles nao esperam o inicio
            if any(e[0] == "inicio" for e in entradas):
                return
            try:
                return self.diario.anexar(id, len(entradas), ("inicio", nome, entrada))
            except Conflito:
                continue

    def sinalizar(self, id, nome, valor, chave):
        while True:
            entradas = self.diario.ler(id)
            if any(e[0] == "sinal" and e[3] == chave for e in entradas):
                return
            try:
                return self.diario.anexar(id, len(entradas), ("sinal", nome, valor, chave, self.relogio()))
            except Conflito:
                continue

    def avancar(self, id):
        while True:
            entradas = self.diario.ler(id)
            fim = next((e for e in entradas if e[0] == "fim"), None)
            if fim:
                return fim[1], fim[2]
            inicio = next((e for e in entradas if e[0] == "inicio"), None)
            if inicio is None:
                raise KeyError(id)
            _, nome, entrada = inicio
            ctx = _Contexto(self, id, entradas)
            gravar = ctx._gravar

            def vigiar(item):                   # um Conflito dentro do fluxo tambem nao pode ser engolido
                try:
                    gravar(item)
                except Conflito:
                    raise _Parar("de novo") from None
            ctx._gravar = vigiar
            try:
                try:
                    resultado = "pronto", self.fluxos[nome](ctx, entrada)
                except Exception as e:
                    resultado = "falhou", str(e)
                if ctx.n <= ctx.ultimo:
                    raise _Parar("divergiu", f"o codigo terminou no comando {ctx.n}, e o diario vai ate o {ctx.ultimo}")
                ctx._gravar(("fim", *resultado))
                return resultado
            except _Parar as p:
                if p.motivo == "divergiu":
                    raise Divergiu(p.valor) from None
                if p.motivo == "esperando":
                    return "esperando", p.valor
