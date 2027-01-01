"""Laboratorio 7, referencia: a mesma loja, corrigida. Uso: python3 lab7_loja.py
Abra http://127.0.0.1:8007. Contas: ana/ana123, bia/bia123, chefe/chefe123.
Nunca exponha em rede: o servidor so escuta na propria maquina."""
import html
import secrets
import sqlite3
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlsplit


def novo_banco():
    db = sqlite3.connect(":memory:", check_same_thread=False)
    db.executescript("""
        CREATE TABLE usuarios (nome TEXT PRIMARY KEY, senha TEXT, papel TEXT);
        INSERT INTO usuarios VALUES ('ana','ana123','cliente'), ('bia','bia123','cliente'),
                                    ('chefe','chefe123','admin');
        CREATE TABLE produtos (nome TEXT, preco INTEGER, visivel INTEGER);
        INSERT INTO produtos VALUES ('caneca', 30, 1), ('camiseta', 60, 1), ('prototipo', 999, 0);
        CREATE TABLE faturas (id INTEGER PRIMARY KEY, dono TEXT, texto TEXT);
        INSERT INTO faturas VALUES (1, 'ana', 'Fatura da Ana: R$ 30'), (2, 'bia', 'Fatura da Bia: R$ 60');
        CREATE TABLE recados (autor TEXT, texto TEXT);
    """)
    return db


class Loja(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def responder(self, status, corpo, cabecalhos=()):
        dados = f"<!DOCTYPE html><meta charset=utf-8><title>Loja</title>{corpo}".encode()
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(dados)))
        for nome, valor in cabecalhos:
            self.send_header(nome, valor)
        self.end_headers()
        self.wfile.write(dados)

    def usuario(self):
        """Devolve (nome, papel) de quem fez o pedido, ou None."""
        for parte in self.headers.get("Cookie", "").split(";"):
            chave, _, valor = parte.strip().partition("=")
            if chave == "sessao":
                nome = self.server.sessoes.get(valor)    # o cookie e so um numero sorteado
                return self.server.db.execute(
                    "SELECT nome, papel FROM usuarios WHERE nome = ?", (nome,)).fetchone()

    def do_GET(self):
        url = urlsplit(self.path)
        q = {k: v[0] for k, v in parse_qs(url.query).items()}
        eu, db = self.usuario(), self.server.db
        if url.path == "/":
            menu = '<a href="/faturas">Minhas faturas</a> <a href="/recados">Recados</a>' if eu else ""
            if eu and eu[1] == "admin":
                menu += ' <a href="/admin">Administrar</a>'
            return self.responder(200, f"""<h1>Loja</h1>{menu}
                <form action=/buscar><input name=q><button>Buscar</button></form>
                <form action=/entrar method=post><input name=nome><input name=senha type=password>
                <button>Entrar</button></form>""")
        if url.path == "/buscar":
            linhas = db.execute("SELECT nome, preco FROM produtos WHERE visivel = 1 AND nome LIKE ?",
                                (f"%{q.get('q', '')}%",)).fetchall()
            return self.responder(200, "".join(f"<p>{n}: R$ {p}</p>" for n, p in linhas) or "Nada encontrado")
        if not eu:
            return self.responder(401, "Entre primeiro")
        if url.path == "/faturas":
            linhas = db.execute("SELECT id FROM faturas WHERE dono = ?", (eu[0],))
            return self.responder(200, "".join(f'<a href="/fatura?id={i}">Fatura {i}</a>' for i, in linhas))
        if url.path == "/fatura":
            linha = db.execute("SELECT texto FROM faturas WHERE id = ? AND dono = ?",
                               (q.get("id"), eu[0])).fetchone()
            return self.responder(200, linha[0]) if linha else self.responder(404, "Nao existe")
        if url.path == "/recados":
            linhas = db.execute("SELECT autor, texto FROM recados").fetchall()
            return self.responder(200, "".join(f"<p>{html.escape(a)}: {html.escape(t)}</p>" for a, t in linhas) +
                                  "<form method=post><input name=texto><button>Enviar</button></form>")
        if url.path == "/admin":
            if eu[1] != "admin":
                return self.responder(403, "Sem permissao")
            linhas = db.execute("SELECT nome, papel FROM usuarios")
            return self.responder(200, "".join(f"<p>{n} ({p})</p>" for n, p in linhas))
        self.responder(404, "Nao existe")

    def do_POST(self):
        tamanho = int(self.headers.get("Content-Length") or 0)
        f = {k: v[0] for k, v in parse_qs(self.rfile.read(tamanho).decode()).items()}
        db = self.server.db
        if self.path == "/entrar":
            linha = db.execute("SELECT senha FROM usuarios WHERE nome = ?", (f.get("nome"),)).fetchone()
            certa = linha[0] if linha else ""
            if not secrets.compare_digest(certa.encode(), f.get("senha", "").encode()) or not linha:
                return self.responder(401, "Usuario ou senha invalidos")
            token = secrets.token_urlsafe(32)
            self.server.sessoes[token] = f["nome"]
            return self.responder(303, "", [("Location", "/"), (
                "Set-Cookie", f"sessao={token}; HttpOnly; SameSite=Lax; Path=/")])
        eu = self.usuario()
        if not eu:
            return self.responder(401, "Entre primeiro")
        if self.path == "/recados":
            db.execute("INSERT INTO recados VALUES (?, ?)", (eu[0], f.get("texto", "")))
            return self.responder(303, "", [("Location", "/recados")])
        self.responder(404, "Nao existe")


def criar(porta=8007):
    servidor = HTTPServer(("127.0.0.1", porta), Loja)
    servidor.db = novo_banco()
    servidor.sessoes = {}
    return servidor


if __name__ == "__main__":
    print("Loja em http://127.0.0.1:8007 (Ctrl+C para parar)")
    try:
        criar().serve_forever()
    except KeyboardInterrupt:
        pass
