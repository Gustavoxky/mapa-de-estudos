"""Examina o servidor de fora e o que há no disco, e responde em JSON. Roda na máquina pagamento."""
import json, os, re, socket, ssl


def conectar(raiz=None):
    c = ssl.create_default_context(cafile=raiz) if raiz else ssl._create_unverified_context()
    with socket.create_connection(("127.0.0.1", 8443), 2) as s, c.wrap_socket(s, server_hostname="pagamento") as t:
        return t.getpeercert(True)


def provar(raiz):
    try:
        conectar(raiz)
        return ""
    except OSError as e:
        return getattr(e, "verify_message", None) or str(e)


def linhas(arquivo):
    try:
        with open(arquivo) as f:
            return [l.split() for l in f]
    except FileNotFoundError:
        return []


try:
    servido = conectar()
except OSError:
    servido = None
with open("/certs/servidor.pem") as f:
    primeiro = re.search("-----BEGIN CERTIFICATE-----.*?-----END CERTIFICATE-----", f.read(), re.S)
print(json.dumps({
    "antiga": provar("/raizes/antiga.pem"), "nova": provar("/raizes/nova.pem"),
    "emDia": bool(servido and primeiro and ssl.PEM_cert_to_DER_cert(primeiro[0]) == servido),
    "gancho": int(os.stat("/certs/depois.sh").st_mtime) if os.path.exists("/certs/depois.sh") else None,
    "renovacao": int(linhas("/certs/renovacoes")[-1][0]), "trocas": [[int(h), a] for h, a in linhas("/certs/trocas")],
}))
