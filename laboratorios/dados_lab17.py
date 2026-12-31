"""O material do lab 17. Fabrica certificados X.509 e um projeto ficticio para varrer.

As estruturas sao validas, mas as chaves e as assinaturas sao bytes sorteados: nada aqui abre nada.
Leia este arquivo so depois de tentar: ele mostra, de tras para a frente, o que voce precisa ler.
"""
import base64, json, struct
from datetime import date

OIDS = {"ec": "1.2.840.10045.2.1", "P-256": "1.2.840.10045.3.1.7", "P-384": "1.3.132.0.34", "P-521": "1.3.132.0.35",
        "rsa": "1.2.840.113549.1.1.1", "Ed25519": "1.3.101.112", "ML-DSA-65": "2.16.840.1.101.3.4.3.18",
        "ecdsa-sha256": "1.2.840.10045.4.3.2", "ecdsa-sha384": "1.2.840.10045.4.3.3",
        "cn": "2.5.4.3", "org": "2.5.4.10", "basicas": "2.5.29.19", "nota": "1.3.6.1.4.1.99999.1"}


def tlv(tag, *partes):
    corpo = b"".join(partes)
    n = len(corpo)
    if n < 128:
        return bytes([tag, n]) + corpo
    t = n.to_bytes((n.bit_length() + 7) // 8, "big")
    return bytes([tag, 128 | len(t)]) + t + corpo


def oid(texto):
    a, b, *resto = map(int, texto.split("."))
    saida = b""
    for n in [40 * a + b, *resto]:
        grupo = [n & 127]
        while n > 127:
            n >>= 7
            grupo.append(128 | n & 127)
        saida += bytes(reversed(grupo))
    return tlv(6, saida)


def inteiro(n):
    return tlv(2, n.to_bytes(n.bit_length() // 8 + 1, "big"))


def nome(cn, org=None):
    pares = ([("org", org)] if org else []) + ([("cn", cn)] if cn else [])
    return tlv(48, *(tlv(49, tlv(48, oid(OIDS[k]), tlv(12 if any(ord(c) > 127 for c in v) else 19, v.encode()))) for k, v in pares))


def instante(d):
    return tlv(23, d.strftime("%y%m%d120000Z").encode()) if 1950 <= d.year < 2050 else tlv(24, d.strftime("%Y%m%d120000Z").encode())


def sorteia(r, n):
    return bytes(r.randrange(256) for _ in range(n))


def chave_publica(r, tipo):
    if tipo.startswith("RSA-"):
        bits = int(tipo[4:])
        n = r.getrandbits(bits) | 1 << (bits - 1) | 1
        return tlv(48, tlv(48, oid(OIDS["rsa"]), tlv(5)), tlv(3, b"\0", tlv(48, inteiro(n), inteiro(65537))))
    if tipo.startswith("P-"):
        tam = {"P-256": 64, "P-384": 96, "P-521": 132}[tipo]
        return tlv(48, tlv(48, oid(OIDS["ec"]), oid(OIDS[tipo])), tlv(3, b"\0\4", sorteia(r, tam)))
    return tlv(48, tlv(48, oid(OIDS[tipo])), tlv(3, b"\0", sorteia(r, 32 if tipo == "Ed25519" else 1952)))


def certificado(r, assunto="site", emissor="AC", chave="P-256", autoridade=False, vence=date(2027, 6, 1),
                assinado="ecdsa-sha384", v1=False, org=None, isca=None):
    """DER de um certificado. isca: OID de outro algoritmo, escondido em uma extensao qualquer."""
    alg = tlv(48, oid(OIDS[assinado]))
    extensoes = []
    if isca:
        extensoes.append(tlv(48, oid(OIDS["nota"]), tlv(4, tlv(48, oid(OIDS["ec"]), oid(OIDS[isca])))))
    if autoridade:
        extensoes.append(tlv(48, oid(OIDS["basicas"]), tlv(1, b"\xff"), tlv(4, tlv(48, tlv(1, b"\xff"), inteiro(0)))))
    elif not v1 and r.random() < .5:
        extensoes.append(tlv(48, oid(OIDS["basicas"]), tlv(4, tlv(48))))
    miolo = [b"" if v1 else tlv(160, inteiro(2)), inteiro(r.getrandbits(120)), alg, nome(emissor, org),
             tlv(48, instante(date(2026, 1, 1)), instante(vence)), nome(assunto, org), chave_publica(r, chave)]
    if extensoes and not v1:
        miolo.append(tlv(163, tlv(48, *extensoes)))
    return tlv(48, tlv(48, *miolo), alg, tlv(3, b"\0", sorteia(r, 70)))


def pem(der, recuo=""):
    b = base64.b64encode(der).decode()
    linhas = ["-----BEGIN CERTIFICATE-----", *(b[i:i + 64] for i in range(0, len(b), 64)), "-----END CERTIFICATE-----"]
    return "\n".join(recuo + l for l in linhas)


def token(alg, r):
    b = lambda d: base64.urlsafe_b64encode(d).rstrip(b"=").decode()
    return ".".join([b(json.dumps({"typ": "JWT", "alg": alg}).encode()), b(b'{"sub":"ana"}'), b(sorteia(r, 64))])


def chave_ssh(tipo, r):
    campo = lambda b: struct.pack(">I", len(b)) + b
    if tipo == "Ed25519":
        prefixo, corpo = "ssh-ed25519", campo(sorteia(r, 32))
    elif tipo.startswith("RSA-"):
        bits = int(tipo[4:])
        n = r.getrandbits(bits) | 1 << (bits - 1) | 1
        prefixo, corpo = "ssh-rsa", campo(b"\1\0\1") + campo(n.to_bytes(bits // 8 + 1, "big"))
    else:
        curva = "nistp" + tipo[2:]
        prefixo, corpo = "ecdsa-sha2-" + curva, campo(curva.encode()) + campo(b"\4" + sorteia(r, 64))
    return prefixo + " " + base64.b64encode(campo(prefixo.encode()) + corpo).decode()


def _bloco(r):
    """Um pedaco de arquivo e o que ha nele: (extensoes possiveis, linhas, [(deslocamento, uso, algoritmo)])."""
    tipo = r.choice(["P-256", "P-384", "RSA-2048", "RSA-4096", "Ed25519", "ML-DSA-65"])
    qual = r.randrange(9)
    if qual == 0:                                             # cadeia: folha e autoridade
        outra, recuo = r.choice(["P-256", "P-384", "RSA-4096"]), r.choice(["", "    "])
        a = pem(certificado(r, chave=tipo, isca=r.choice([None, "P-256"])), recuo).split("\n")
        b = pem(certificado(r, chave=outra, autoridade=True), recuo).split("\n")
        return "todas", a + b, [(0, "certificado", tipo), (len(a), "autoridade", outra)]
    if qual == 1:                                             # copia cortada ao meio
        linhas = pem(certificado(r, chave=tipo)).split("\n")
        return "todas", linhas[:3] + linhas[-1:], [(0, "certificado", "ilegivel")]
    if qual == 2:
        alg, nome_ = r.choice([("ES256", "P-256"), ("ES384", "P-384"), ("EdDSA", "Ed25519"), ("RS256", "RSA"), ("HS256", None)])
        return "todas", ['exemplo: "' + token(alg, r) + '"'], [(0, "token", nome_)] if nome_ else []
    if qual == 3:
        alg, nome_ = r.choice([("ES256", "P-256"), ("PS256", "RSA"), ("EdDSA", "Ed25519"), ("ES512", "P-521"), ("HS256", None)])
        return "config", [r.choice(['algoritmo: {}', 'aceitos = ["{}"]', "ALG={}  # trocar em 2027"]).format(alg)], [(0, "token", nome_)] if nome_ else []
    if qual == 4:
        t = r.choice(["Ed25519", "P-256", "P-384", "RSA-2048", "RSA-3072"])
        return "todas", [chave_ssh(t, r) + " ana@notebook"], [(0, "ssh", t)]
    if qual == 5:
        grupos, achados = r.choice([("X25519:prime256v1", ["X25519", "P-256"]), ("X25519MLKEM768:X25519", []), ("secp384r1", ["P-384"])])
        return "config", [r.choice(["  ssl_ecdh_curve {};", "grupos_tls = {}"]).format(grupos)], [(0, "tls", a) for a in achados]
    if qual == 6:                                             # iscas: nada disto e uso
        return "config", ["# antes: algoritmo: ES256", "modelo: LES2560", "nota: ok # EdDSA foi recusado", "#grupos_tls = X25519"], []
    if qual == 7:
        return "doc", ["Nunca use ES256 nem EdDSA em servicos novos.", "grupos_tls = X25519"], []
    return "todas", ["texto comum", "ssh-ed25519 e um tipo de chave", "eyJ.nao.e"], []


def projeto(r, arquivos=6):
    """(arquivos, verdade): {caminho: texto} e o conjunto de achados (caminho, linha, uso, algoritmo)."""
    textos, verdade = {}, set()
    for i in range(arquivos):
        ext = r.choice([".yaml", ".conf", ".env", ".md"])
        caminho, linhas = f"parte{i}/arquivo{i}{ext}", []
        for _ in range(r.randrange(5)):
            onde, novas, achados = _bloco(r)
            if (onde == "config" and ext == ".md") or (onde == "doc" and ext != ".md"):
                continue
            verdade |= {(caminho, len(linhas) + 1 + d, uso, alg) for d, uso, alg in achados}
            linhas += novas + [""]
        textos[caminho] = "\n".join(linhas)
    return textos, verdade


def empresa(r):
    """Uma empresa pequena: os arquivos e o que se sabe de cada um."""
    c = lambda **k: pem(certificado(r, **k))
    arquivos = {
        "borda/cadeia.pem": c(assunto="loja.exemplo", chave="P-256") + "\n" + c(assunto="AC Intermediaria", chave="P-256", autoridade=True),
        "borda/nginx.conf": "server {\n  ssl_ecdh_curve X25519MLKEM768:X25519;\n}",
        "interno/cadeia.pem": c(assunto="AC interna", chave="P-256", autoridade=True),
        "tunel/clinicas.conf": "# dados de saude\ngrupos_tls = X25519:prime256v1",
        "contas/emissor.yaml": "assinatura:\n  algoritmo: ES256",
        "pedidos/verificador.yaml": "aceitos: [ES256]",
        "firmware/chave.pem": c(assunto="atualizacao", chave="P-256", vence=date(2055, 1, 1)),
        "equipe/chaves.txt": "\n".join(chave_ssh(t, r) + " pessoa" for t in ("Ed25519", "RSA-3072", "Ed25519")),
        "legado/parceiro.pem": c(assunto="parceiro", chave="RSA-1024"),
        "docs/decisao.md": "Trocamos ES256 por outro algoritmo em 2027.",
    }
    contexto = {
        "borda/cadeia.pem": dict(semanas=2, publico=True), "borda/nginx.conf": dict(semanas=1, sigilo=10),
        "interno/cadeia.pem": dict(semanas=6), "tunel/clinicas.conf": dict(semanas=8, sigilo=20),
        "contas/emissor.yaml": dict(semanas=2, depois_de=["pedidos/verificador.yaml", "aplicativo/versao.txt"]),
        "pedidos/verificador.yaml": dict(semanas=3), "aplicativo/versao.txt": dict(semanas=20),
        "firmware/chave.pem": dict(semanas=40), "equipe/chaves.txt": dict(semanas=1),
    }
    return arquivos, contexto
