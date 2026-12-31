from collections import defaultdict


def _regras(fatos):
    """Cada regra: (de quem parte, o que entrega)."""
    fatos = set(fatos)
    repos = {f[2] for f in fatos if f[0] == "escreve"}
    for f in fatos:
        tipo = f[0]
        if tipo in ("membro", "administra", "redefine", "escreve", "segredo"):
            yield f[1], f[2]
        elif tipo == "sessao":
            yield f[2], f[1]
        elif tipo == "senha_fraca":
            yield "todos", f[1]
        elif tipo == "confia_ci":
            for r in repos:
                if r == f[2] or (f[2].endswith("*") and r.startswith(f[2][:-1])):
                    yield r, f[1]
        elif tipo == "pode_assumir" and ("confia", f[2], f[1]) in fatos:
            yield f[1], f[2]
        elif tipo == "entrega" and ("executa", f[1]) in fatos:
            yield f[1], f[2]


def controla(fatos, inicio):
    vizinhos = defaultdict(set)
    for de, para in _regras(fatos):
        vizinhos[de].add(para)
    vistos, pilha = {inicio}, [inicio]
    while pilha:
        for n in vizinhos[pilha.pop()] - vistos:
            vistos.add(n)
            pilha.append(n)
    return vistos


def explicar(fatos, inicio, alvo):
    chega = lambda fs: alvo in controla(fs, inicio)
    fatos = sorted(fatos)
    if not chega(fatos):
        return None
    tamanho = max(1, len(fatos) // 2)            # tira pedacos cada vez menores
    while True:
        i, tirou = 0, False
        while i < len(fatos):
            menor = fatos[:i] + fatos[i + tamanho:]
            if chega(menor):
                fatos, tirou = menor, True
            else:
                i += tamanho
        if tamanho > 1:
            tamanho //= 2
        elif not tirou:
            return fatos


def menor_correcao(fatos, inicios, alvo, intocaveis=()):
    fatos, intocaveis = set(fatos), set(intocaveis)

    def caminho(fs):
        return next((c for i in inicios if (c := explicar(fs, i, alvo)) is not None), None)

    def tentar(fs, restam):
        """Todo conserto precisa cortar algo DESTE caminho: basta experimentar os fatos dele."""
        c = caminho(fs)
        if c is None:
            return set()
        if restam:
            for f in c:
                if f not in intocaveis and (r := tentar(fs - {f}, restam - 1)) is not None:
                    return r | {f}
        return None

    if caminho(fatos & intocaveis) is not None:
        return None
    return next(r for n in range(len(fatos) + 1) if (r := tentar(fatos, n)) is not None)
