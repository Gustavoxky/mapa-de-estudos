"""Um servidor HTTP pequeno e o comando pedir, para os cenários que conversam por HTTP.

pedir <endereço> [nome=valor]...      GET, com os valores já codificados no endereço
pedir -p <endereço> [nome=valor]...   POST, com os valores no corpo
Não segue redirecionamentos: mostra para onde apontam."""
import http.client, http.server, sys, urllib.parse


class Recusa(Exception):
    """Interrompe uma resposta com um código e um texto."""

    def __init__(self, codigo, texto):
        super().__init__(texto)
        self.codigo = codigo


def servir_http(responder, porta=80):
    """responder(metodo, caminho, campos) devolve o texto, ou (código, texto), ou (302, destino)."""
    class Pedido(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            url = urllib.parse.urlsplit(self.path)
            corpo = self.rfile.read(min(int(self.headers.get("Content-Length") or 0), 65536)).decode()
            campos = dict(urllib.parse.parse_qsl(url.query if self.command == "GET" else corpo, keep_blank_values=True))
            try:
                r = responder(self.command, url.path, campos)
                codigo, texto = r if isinstance(r, tuple) else (200, r)
            except Recusa as e:
                codigo, texto = e.codigo, str(e)
            dados = (texto.rstrip("\n") + "\n").encode()
            self.send_response(codigo)
            if codigo == 302:
                self.send_header("Location", texto)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(dados)))
            self.end_headers()
            self.wfile.write(dados)

        do_POST = do_GET

        def log_message(self, *_):
            pass

    return http.server.ThreadingHTTPServer(("0.0.0.0", porta), Pedido)


def pedir(endereco, metodo="GET", /, **campos):
    """Um pedido só. Devolve o código, o destino do redirecionamento ou None, e o texto."""
    url = urllib.parse.urlsplit(endereco if "://" in endereco else f"http://{endereco}")
    if url.scheme != "http" or not url.hostname:
        raise ValueError(f"endereço inválido: {endereco}")
    dados = urllib.parse.urlencode(campos)
    caminho = (url.path or "/") + (f"?{url.query}" if url.query else "")
    if metodo == "GET" and dados:
        caminho += ("&" if url.query else "?") + dados
    c = http.client.HTTPConnection(url.hostname, url.port or 80, timeout=5)
    try:
        c.request(metodo, caminho, dados if metodo == "POST" else None)
        r = c.getresponse()
        return r.status, r.getheader("Location") if r.status in (301, 302, 303, 307, 308) else None, r.read(2**20).decode(errors="replace").rstrip("\n")
    finally:
        c.close()


if __name__ == "__main__":
    args = sys.argv[1:]
    metodo = "POST" if args[:1] == ["-p"] else "GET"
    args = args[metodo == "POST":]
    if not args or any("=" not in a for a in args[1:]):
        sys.exit(__doc__)
    try:
        codigo, destino, texto = pedir(args[0], metodo, **dict(a.split("=", 1) for a in args[1:]))
    except (OSError, ValueError) as e:
        sys.exit(f"Sem resposta: {e}")
    if codigo != 200:
        print(f"HTTP {codigo}" + (f", vá para {destino}" if destino else ""), file=sys.stderr)
    if not destino:
        print(texto)
