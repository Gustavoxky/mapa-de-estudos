"""Laboratorio 15, referencia: o mesmo portal, corrigido. Uso: python3 lab15_reembolso.py"""
import hashlib
import hmac
import json
import secrets
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

AUTOMATICO, LIMITE, MAX_PEDIDOS, MAIOR_VALOR = 50, 200, 4, 5000


class Estado:
    def __init__(self):
        self.chave = secrets.token_hex(16)              # assina as aprovacoes
        self.credencial = secrets.token_hex(16)         # identifica o portal perante os servicos internos
        self.senhas = {"ana": "ana123", "bia": "bia123", "chefe": secrets.token_hex(8)}
        self.papeis = {"ana": "pessoa", "bia": "pessoa", "chefe": "gestor"}
        self.sessoes, self.pedidos, self.recebido = {}, {}, {}
        self.tranca = threading.Lock()


def rede(estado, url, cabecalhos=None):
    """A rede de mentira: devolve (status, destino do redirecionamento, corpo)."""
    u = urlsplit(url)
    if u.hostname == "recibos.exemplo":
        if u.path == "/ir":
            return 302, parse_qs(u.query).get("para", [""])[0], ""
        return 200, None, f"Recibo {u.path.strip('/')}: taxi, R$ 32"
    if u.hostname == "config.interno":
        enviada = (cabecalhos or {}).get("X-Credencial", "")      # estar na rede nao basta
        if not hmac.compare_digest(enviada.encode(), estado.credencial.encode()):
            return 403, None, "sem credencial"
        if u.path == "/chaves":
            return 200, None, f"chave_de_aprovacao={estado.chave}"
        return 200, None, "servicos: ok. rotas: /saude /chaves"
    return 502, None, "sem resposta"


def buscar_recibo(estado, url):
    for _ in range(4):
        if urlsplit(url).scheme != "http" or urlsplit(url).hostname != "recibos.exemplo":
            return 403, "so aceitamos recibos.exemplo"            # vale para CADA salto
        status, destino, corpo = rede(estado, url)
        if status != 302:
            return status, corpo
        url = destino
    return 502, "redirecionamentos demais"


def assinar(estado, pedido):
    """A aprovacao vale para este pedido, desta pessoa, com ESTE valor."""
    dados = json.dumps([pedido["id"], pedido["dono"], pedido["valor"]]).encode()
    return hmac.new(estado.chave.encode(), dados, hashlib.sha256).hexdigest()


def ler_valor(texto):
    valor = int(texto)
    if not 1 <= valor <= MAIOR_VALOR:
        raise ValueError("valor fora da faixa")
    return valor


def transferir(estado, pessoa, valor):
    """O banco demora um pouco, como todo servico externo, e ignora valores que nao sao positivos."""
    time.sleep(0.15)
    if valor > 0:
        with estado.tranca:
            estado.recebido[pessoa] = estado.recebido.get(pessoa, 0) + valor


class Portal(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def responder(self, status, dados, cookie=None):
        corpo = (json.dumps(dados, ensure_ascii=False, indent=1) + "\n").encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(corpo)))
        if cookie:
            self.send_header("Set-Cookie", f"sessao={cookie}; HttpOnly; SameSite=Strict; Path=/")
        self.end_headers()
        self.wfile.write(corpo)

    def pessoa(self):
        for parte in self.headers.get("Cookie", "").split(";"):
            chave, _, valor = parte.strip().partition("=")
            if chave == "sessao":
                return self.server.estado.sessoes.get(valor)

    def do_GET(self):
        e, eu = self.server.estado, self.pessoa()
        if self.path == "/ajuda":
            return self.responder(200, {
                "rotas": ["POST /entrar nome senha", "GET /pedidos", "POST /novo descricao valor", "POST /editar id valor",
                          "POST /recibo url", "POST /aprovar id (gestor)", "POST /pagar id aprovacao"],
                "recibos": "Aceitamos http://recibos.exemplo/NUMERO e os links curtos /ir?para=ENDERECO do mesmo site.",
                "suporte": "Algo lento? A equipe acompanha os servicos em http://config.interno/saude"})
        if not eu:
            return self.responder(401, {"erro": "entre primeiro"})
        if self.path == "/pedidos":
            return self.responder(200, {"pedidos": [p for p in e.pedidos.values() if p["dono"] == eu],
                                        "recebido": e.recebido.get(eu, 0)})
        self.responder(404, {"erro": "nao existe"})

    def do_POST(self):
        tamanho = min(int(self.headers.get("Content-Length") or 0), 10_000)
        f = {k: v[0] for k, v in parse_qs(self.rfile.read(tamanho).decode()).items()}
        e = self.server.estado
        if self.path == "/entrar":
            certa = e.senhas.get(f.get("nome"), "")
            if not certa or not hmac.compare_digest(certa.encode(), f.get("senha", "").encode()):
                return self.responder(401, {"erro": "nome ou senha invalidos"})
            token = secrets.token_urlsafe(32)
            e.sessoes[token] = f["nome"]
            return self.responder(200, {"ola": f["nome"]}, cookie=token)
        eu = self.pessoa()
        if not eu:
            return self.responder(401, {"erro": "entre primeiro"})
        rota = {"/novo": self.novo, "/editar": self.editar, "/recibo": self.recibo,
                "/aprovar": self.aprovar, "/pagar": self.pagar}.get(self.path)
        if not rota:
            return self.responder(404, {"erro": "nao existe"})
        try:
            self.responder(*rota(e, eu, f))
        except (KeyError, ValueError):
            self.responder(400, {"erro": "campo ausente ou invalido"})

    def novo(self, e, eu, f):
        valor = ler_valor(f["valor"])
        with e.tranca:
            if sum(p["dono"] == eu for p in e.pedidos.values()) >= MAX_PEDIDOS:
                return 403, {"erro": "limite de pedidos do dia"}
            p = {"id": len(e.pedidos) + 1, "dono": eu, "descricao": f.get("descricao", ""), "valor": valor,
                 "aprovacao": None, "pago": False}
            if valor <= AUTOMATICO:
                p["aprovacao"] = assinar(e, p)
            e.pedidos[p["id"]] = p
        return 200, p

    def meu(self, e, eu, f):
        p = e.pedidos[int(f["id"])]
        if p["dono"] != eu:
            raise KeyError
        return p

    def editar(self, e, eu, f):
        p, valor = self.meu(e, eu, f), ler_valor(f["valor"])
        with e.tranca:
            if p["pago"]:
                return 409, {"erro": "ja pago"}
            p["valor"] = valor
            p["aprovacao"] = assinar(e, p) if valor <= AUTOMATICO else None
        return 200, p

    def recibo(self, e, eu, f):
        status, corpo = buscar_recibo(e, f["url"])
        return status, {"conteudo": corpo[:200]}

    def aprovar(self, e, eu, f):
        if e.papeis[eu] != "gestor":
            return 403, {"erro": "so o gestor"}
        p = e.pedidos[int(f["id"])]
        p["aprovacao"] = assinar(e, p)
        return 200, p

    def pagar(self, e, eu, f):
        p = self.meu(e, eu, f)
        with e.tranca:                                  # conferir e reservar sao um passo so
            if not hmac.compare_digest(assinar(e, p).encode(), f["aprovacao"].encode()):
                return 403, {"erro": "aprovacao invalida"}
            if p["pago"]:
                return 409, {"erro": "ja pago"}
            ja_pago = sum(x["valor"] for x in e.pedidos.values() if x["dono"] == eu and x["pago"])
            if ja_pago + p["valor"] > LIMITE:
                return 403, {"erro": "limite do dia"}
            p["pago"] = True                            # conta no limite antes de falar com o banco
        transferir(e, eu, p["valor"])                   # se o banco pudesse falhar, aqui entraria a compensacao
        return 200, p


def criar(porta=8015):
    servidor = ThreadingHTTPServer(("127.0.0.1", porta), Portal)
    servidor.daemon_threads = True
    servidor.estado = Estado()
    return servidor


if __name__ == "__main__":
    print("Portal em http://127.0.0.1:8015/ajuda (Ctrl+C para parar)")
    try:
        criar().serve_forever()
    except KeyboardInterrupt:
        pass
