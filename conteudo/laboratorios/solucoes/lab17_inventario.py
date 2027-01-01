import base64, binascii, json, re, struct
from datetime import date, datetime, timedelta
from graphlib import CycleError, TopologicalSorter

CURVAS = {"1.2.840.10045.3.1.7": "P-256", "1.3.132.0.34": "P-384", "1.3.132.0.35": "P-521"}
CHAVES = {"1.3.101.112": "Ed25519", "2.16.840.1.101.3.4.3.18": "ML-DSA-65"}


def _ler(b, i=0):
    """(tag, conteudo, proximo). Uma leitura so, sempre dentro dos limites."""
    if i + 2 > len(b):
        raise ValueError("cortado")
    tag, n, i = b[i], b[i + 1], i + 2
    if n >= 128:
        q = n & 127
        if not 1 <= q <= 4 or i + q > len(b):
            raise ValueError("tamanho invalido")
        n, i = int.from_bytes(b[i:i + q], "big"), i + q
    if i + n > len(b):
        raise ValueError("cortado")
    return tag, b[i:i + n], i + n


def _filhos(b):
    i, saida = 0, []
    while i < len(b):
        tag, c, i = _ler(b, i)
        saida.append((tag, c))
    return saida


def _um(b, tag):
    t, c, fim = _ler(b)
    if t != tag or fim != len(b):
        raise ValueError("estrutura inesperada")
    return c


def _oid(par):
    tag, b = par
    if tag != 6 or not b or b[-1] & 128:
        raise ValueError("identificador invalido")
    numeros, n = [], 0
    for x in b:
        n = n << 7 | x & 127
        if not x & 128:
            numeros.append(n)
            n = 0
    a = min(numeros[0] // 40, 2)
    return ".".join(map(str, [a, numeros[0] - 40 * a, *numeros[1:]]))


def _nome(b):
    for _, conjunto in _filhos(b):
        for _, par in _filhos(conjunto):
            tipo, valor = _filhos(par)
            if _oid(tipo) == "2.5.4.3":
                return valor[1].decode("utf-8")
    return ""


def _data(par):
    tag, b = par
    texto = b.decode("ascii")
    if tag == 23:
        texto = ("19" if int(texto[:2]) >= 50 else "20") + texto
    elif tag != 24:
        raise ValueError("data invalida")
    return datetime.strptime(texto, "%Y%m%d%H%M%SZ").date()


def _chave(b):
    alg, bits = _filhos(b)
    partes = _filhos(alg[1])
    tipo = _oid(partes[0])
    if tipo == "1.2.840.10045.2.1":
        return CURVAS.get(_oid(partes[1]), "desconhecido")
    if tipo == "1.2.840.113549.1.1.1":
        n = _filhos(_um(bits[1][1:], 48))[0][1]
        return f"RSA-{int.from_bytes(n, 'big').bit_length()}"
    return CHAVES.get(tipo, "desconhecido")


def ler_certificado(der):
    try:
        tbs = _filhos(_um(der, 48))[0]
        campos = _filhos(tbs[1])
        if campos[0][0] == 160:                             # a versao e opcional
            campos = campos[1:]
        _, _, emissor, validade, assunto, chave = campos[:6]
        autoridade = False
        for tag, c in campos[6:]:
            if tag == 163:
                for _, ext in _filhos(_um(c, 48)):
                    partes = _filhos(ext)
                    if _oid(partes[0]) == "2.5.29.19":
                        dentro = _filhos(_um(partes[-1][1], 48))
                        autoridade = bool(dentro) and dentro[0][0] == 1 and dentro[0][1] != b"\0"
        return {"nome": _nome(assunto[1]), "emissor": _nome(emissor[1]), "chave": _chave(chave[1]),
                "autoridade": autoridade, "vence": _data(_filhos(validade[1])[1])}
    except (ValueError, IndexError, TypeError) as e:        # UnicodeDecodeError e um ValueError
        raise ValueError(f"certificado invalido: {e}") from None


PEM = re.compile(r"-----BEGIN CERTIFICATE-----(.*?)-----END CERTIFICATE-----", re.S)
SSH = re.compile(r"\b(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp(?:256|384|521)) (AAAA[A-Za-z0-9+/]+=*)")
JWT = re.compile(r"\beyJ[\w-]*\.[\w-]+\.[\w-]*")
NOMES = {"ES256": "P-256", "ES384": "P-384", "ES512": "P-521", "EdDSA": "Ed25519", "RS256": "RSA", "PS256": "RSA"}
PALAVRA = re.compile(r"\b(" + "|".join(NOMES) + r")\b")
TLS = re.compile(r"^\s*(?:ssl_ecdh_curve|grupos_tls)[\s=]+([\w:-]+)")
GRUPOS = {"prime256v1": "P-256", "secp384r1": "P-384", "secp521r1": "P-521"}


def _ssh(tipo, texto):
    if tipo == "ssh-ed25519":
        return "Ed25519"
    if tipo != "ssh-rsa":
        return "P-" + tipo[-3:]
    b, campos = base64.b64decode(texto), []
    while b:
        n, = struct.unpack(">I", b[:4])
        campos.append(b[4:4 + n])
        b = b[4 + n:]
    return f"RSA-{int.from_bytes(campos[2], 'big').bit_length()}"


def varrer(arquivos):
    achados = set()
    for caminho, texto in arquivos.items():
        for m in PEM.finditer(texto):
            try:
                c = ler_certificado(base64.b64decode("".join(m[1].split()), validate=True))
                uso, alg = "autoridade" if c["autoridade"] else "certificado", c["chave"]
            except ValueError:                              # binascii.Error tambem e um
                uso, alg = "certificado", "ilegivel"
            achados.add((caminho, texto.count("\n", 0, m.start()) + 1, uso, alg))
        for n, linha in enumerate(texto.split("\n"), 1):
            for m in SSH.finditer(linha):
                try:
                    achados.add((caminho, n, "ssh", _ssh(*m.groups())))
                except (ValueError, struct.error, IndexError):
                    achados.add((caminho, n, "ssh", "ilegivel"))
            for m in JWT.finditer(linha):
                cabeca = m[0].split(".")[0]
                try:
                    alg = json.loads(base64.urlsafe_b64decode(cabeca + "=" * (-len(cabeca) % 4))).get("alg")
                except (ValueError, AttributeError):
                    continue
                if alg in NOMES:
                    achados.add((caminho, n, "token", NOMES[alg]))
            if caminho.endswith(".md"):
                continue
            util = re.split(r"(?:^|\s)#", linha, maxsplit=1)[0]
            achados |= {(caminho, n, "token", NOMES[p]) for p in PALAVRA.findall(JWT.sub("", util))}
            m = TLS.match(util)
            if m and "MLKEM" not in m[1].upper():
                achados |= {(caminho, n, "tls", GRUPOS.get(g, g)) for g in m[1].split(":")}
    return sorted(achados)


def _prazo(uso, alg, info, hoje):
    if alg in ("ilegivel", "desconhecido") or (alg.startswith("RSA-") and int(alg[4:]) < 2048):
        return hoje
    if uso == "tls" and info.get("sigilo", 0) >= 5:
        return hoje
    if alg == "ML-DSA-65":
        return None
    if alg == "P-256" and uso == "autoridade" and info.get("publico"):
        return date(2027, 3, 15)
    return date(2027, 12, 31) if alg in ("P-256", "Ed25519", "X25519") else date(2028, 12, 31)


def fila(arquivos, contexto, hoje):
    termina, sem_dono = {}, set()
    for caminho, _, uso, alg in varrer(arquivos):
        if caminho not in contexto:
            sem_dono.add(caminho)
            continue
        p = _prazo(uso, alg, contexto[caminho], hoje)
        if p:
            termina[caminho] = min(p, termina.get(caminho, p))
    try:
        ordem = list(TopologicalSorter({c: i.get("depois_de", ()) for c, i in contexto.items()}).static_order())
    except CycleError as e:
        raise ValueError(f"dependencia circular: {e.args[1]}") from None
    saida = []
    for caminho in reversed(ordem):
        if caminho in termina:
            comeca = termina[caminho] - timedelta(weeks=contexto[caminho]["semanas"])
            saida.append((comeca, caminho))
            for antes in contexto[caminho].get("depois_de", ()):
                termina[antes] = min(comeca, termina.get(antes, comeca))
    return sorted(saida), sorted(sem_dono)
