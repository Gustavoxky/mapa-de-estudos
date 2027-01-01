"""Laboratorio 11, referencia: a mesma API, corrigida. Uso: python3 lab11_api.py
Escuta so em http://127.0.0.1:8011. Contas: ana/ana123, bia/bia123, chefe/chefe123.
A "internet" que a API acessa e simulada (REDE): nada sai da sua maquina.

POST /login {nome, senha}                      -> {token}; use "Authorization: Bearer TOKEN"
GET  /eu                 PATCH /eu {campos}       dados da propria conta
GET  /usuarios/NOME                               perfil publico de um colega
GET  /v2/pedidos/ID      GET /v1/pedidos/ID       v1 e a versao antiga, ainda no ar
POST /importar {url}                              baixa um arquivo publico
POST /recuperar {nome}                            manda um codigo de 4 digitos por "e-mail"
POST /recuperar/confirmar {nome, codigo, nova}
GET  /admin/usuarios                              so para papel admin
GET  /autorizar?client_id&redirect_uri&escopo&state&code_challenge   OAuth: devolve 302 com code
POST /token {client_id, redirect_uri, code, code_verifier}  -> {token} limitado ao escopo
"""
import base64
import hashlib
import ipaddress
import json
import secrets
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlencode, urljoin, urlsplit

# nome -> enderecos; (endereco, caminho) -> (status, destino do redirecionamento, corpo)
NOMES = {"arquivos.exemplo.com": ["93.184.216.34"], "interno.exemplo.com": ["10.0.0.5"]}
REDE = {("93.184.216.34", "/dados.csv"): (200, None, "a,b\n1,2"),
        ("93.184.216.34", "/mudou.csv"): (302, "/dados.csv", ""),
        ("93.184.216.34", "/atalho"): (302, "http://169.254.169.254/credenciais", ""),
        ("10.0.0.5", "/"): (200, None, "painel interno"),
        ("127.0.0.1", "/"): (200, None, "servico local"),
        ("169.254.169.254", "/credenciais"): (200, None, "CHAVE-DA-NUVEM")}
CLIENTES = {"agenda": "https://agenda.exemplo.com/retorno", "loja": "https://loja.exemplo.com/retorno"}


def resolver(nome):
    try:
        return [str(ipaddress.ip_address(nome.strip("[]")))]
    except ValueError:
        return NOMES.get(nome, [])


def conectar(ip, caminho):
    """Pedido HTTP simulado. Nao segue redirecionamentos."""
    return REDE.get((ip, caminho or "/"), (404, None, ""))


def publico(ip):
    ip = ipaddress.ip_address(ip)
    ip = getattr(ip, "ipv4_mapped", None) or ip
    return ip.is_global and not ip.is_multicast


def resumo(senha):
    return hashlib.sha256(senha.encode()).hexdigest()     # simplificado: nao e o tema daqui


class Erro(Exception):
    pass


class API(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def responder(self, status, corpo, **cabecalhos):
        dados = json.dumps(corpo, ensure_ascii=False).encode()
        self.send_response(status)
        for n, v in {"Content-Type": "application/json", "Content-Length": len(dados), **cabecalhos}.items():
            self.send_header(n, str(v))
        self.end_headers()
        self.wfile.write(dados)

    def atender(self):
        url = urlsplit(self.path)
        self.q = {k: v[0] for k, v in parse_qs(url.query).items()}
        try:
            self.corpo = json.loads(self.rfile.read(int(self.headers.get("Content-Length") or 0)) or b"{}")
            partes = [p for p in url.path.split("/") if p]
            nome = "_".join([self.command.lower()] + partes[:2])
            for rota, args in ((nome, []), ("_".join(nome.split("_")[:2]), partes[1:]), (nome, partes[2:])):
                f = getattr(self, "r_" + rota, None)
                if f and f.__code__.co_argcount == len(args) + 1:
                    return f(*args)
            raise Erro(404, "rota inexistente")
        except Erro as e:
            self.responder(e.args[0], {"erro": e.args[1]})
        except (ValueError, KeyError, TypeError, AttributeError):
            self.responder(400, {"erro": "pedido invalido"})

    do_GET = do_POST = do_PATCH = atender

    def sessao(self, escopo):
        """Exige um token valido. escopo: "ler", "escrever" ou "conta"."""
        s = self.server.tokens.get(self.headers.get("Authorization", "")[7:])
        if not s:
            raise Erro(401, "token invalido")
        if escopo not in s["escopos"]:
            raise Erro(403, "escopo insuficiente")
        return s["nome"], self.server.usuarios[s["nome"]]

    def novo_token(self, nome, escopos):
        t = secrets.token_urlsafe(24)
        self.server.tokens[t] = {"nome": nome, "escopos": escopos}
        self.responder(200, {"token": t})

    def r_post_login(self):
        u = self.server.usuarios.get(self.corpo["nome"])
        if not u or not secrets.compare_digest(u["senha"], resumo(self.corpo["senha"])):
            raise Erro(401, "usuario ou senha invalidos")
        self.novo_token(self.corpo["nome"], {"ler", "escrever", "conta"})

    def r_get_eu(self):
        nome, u = self.sessao("ler")
        self.responder(200, {"nome": nome, "apelido": u["apelido"], "email": u["email"], "papel": u["papel"]})

    def r_patch_eu(self):
        _, u = self.sessao("escrever")
        if set(self.corpo) - {"apelido", "email"}:       # lista do que pode, nao do que nao pode
            raise Erro(400, "campo nao permitido")
        u.update({k: str(v) for k, v in self.corpo.items()})
        self.responder(200, {"ok": True})

    def r_get_usuarios(self, nome):
        self.sessao("ler")
        u = self.server.usuarios.get(nome)
        if not u:
            raise Erro(404, "nao existe")
        self.responder(200, {"nome": nome, "apelido": u["apelido"]})

    def r_get_v2_pedidos(self, id):
        nome, _ = self.sessao("ler")
        p = self.server.pedidos.get(id)
        if not p or p["dono"] != nome:
            raise Erro(404, "nao existe")
        self.responder(200, p)

    r_get_v1_pedidos = r_get_v2_pedidos       # a versao antiga usa a mesma regra; melhor ainda e desligar

    def r_post_importar(self):
        self.sessao("escrever")
        url = self.corpo["url"]
        for _ in range(4):
            u = urlsplit(url)
            if u.scheme not in ("http", "https") or not u.hostname:
                raise Erro(400, "destino proibido")
            ips = resolver(u.hostname)
            if not ips or not all(publico(ip) for ip in ips):
                raise Erro(400, "destino proibido")
            status, destino, texto = conectar(ips[0], u.path)     # conecta no IP que foi validado
            if not destino:
                return self.responder(200, {"status": status, "conteudo": texto})
            url = urljoin(url, destino)                           # e valida de novo o proximo
        raise Erro(400, "redirecionamentos demais")

    def r_post_recuperar(self):
        if self.corpo["nome"] in self.server.usuarios:
            codigo = f"{secrets.randbelow(10_000):04d}"
            self.server.codigos[self.corpo["nome"]] = codigo
            self.server.tentativas[self.corpo["nome"]] = 0
            self.server.correio(self.corpo["nome"], codigo)
        self.responder(200, {"ok": "se a conta existir, enviamos um codigo"})

    def r_post_recuperar_confirmar(self):
        nome, codigos = self.corpo["nome"], self.server.codigos
        self.server.tentativas[nome] = self.server.tentativas.get(nome, 0) + 1
        if self.server.tentativas[nome] > 5:
            codigos.pop(nome, None)            # queima o codigo; um novo zera a conta
        if nome not in codigos or not secrets.compare_digest(codigos[nome], str(self.corpo["codigo"])):
            raise Erro(400, "codigo invalido")
        del codigos[nome]
        self.server.usuarios[nome]["senha"] = resumo(self.corpo["nova"])
        self.responder(200, {"ok": True})

    def r_get_admin_usuarios(self):
        _, u = self.sessao("conta")
        if u["papel"] != "admin":
            raise Erro(403, "so para administradores")
        self.responder(200, sorted(self.server.usuarios))

    def r_get_autorizar(self):
        """A pessoa logada aprova que um cliente acesse a conta dela."""
        nome, _ = self.sessao("conta")
        q, registrado = self.q, CLIENTES.get(self.q["client_id"])
        if not registrado or q["redirect_uri"] != registrado:
            raise Erro(400, "redirect_uri invalida")
        escopos = set(q["escopo"].split()) & {"ler", "escrever"}
        codigo = secrets.token_urlsafe(16)
        self.server.autorizacoes[codigo] = {"nome": nome, "escopos": escopos, "cliente": q["client_id"],
                                            "retorno": q["redirect_uri"], "desafio": q["code_challenge"]}
        volta = urlencode({"code": codigo, "state": q.get("state", "")})
        self.responder(302, {}, Location=q["redirect_uri"] + "?" + volta)

    def r_post_token(self):
        c = self.corpo
        a = self.server.autorizacoes.pop(c["code"], None)      # uso unico
        if not a or a["retorno"] != c["redirect_uri"] or a["cliente"] != c["client_id"]:
            raise Erro(400, "code invalido")
        prova = base64.urlsafe_b64encode(hashlib.sha256(c["code_verifier"].encode()).digest())
        if not secrets.compare_digest(prova.rstrip(b"=").decode(), a["desafio"]):
            raise Erro(400, "code invalido")
        self.novo_token(a["nome"], a["escopos"])


def criar(porta=8011, correio=lambda nome, codigo: print(f"[e-mail para {nome}] codigo {codigo}")):
    s = HTTPServer(("127.0.0.1", porta), API)
    s.usuarios = {n: {"apelido": n.title(), "email": n + "@exemplo.com", "senha": resumo(n + "123"),
                      "papel": "admin" if n == "chefe" else "cliente"} for n in ("ana", "bia", "chefe")}
    s.pedidos = {"1": {"dono": "ana", "itens": "caneca"}, "2": {"dono": "bia", "itens": "presente surpresa"}}
    s.tentativas = {}
    s.tokens, s.codigos, s.autorizacoes, s.correio = {}, {}, {}, correio
    return s


if __name__ == "__main__":
    print("API em http://127.0.0.1:8011 (Ctrl+C para parar)")
    try:
        criar().serve_forever()
    except KeyboardInterrupt:
        pass
