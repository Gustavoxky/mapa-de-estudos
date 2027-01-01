"""O site do parceiro. /ir é um redirecionamento aberto: manda para qualquer lugar. Muitos sites têm um."""
from web import servir_http


def responder(metodo, caminho, campos):
    match caminho:
        case "/cadeira":
            return "[foto da cadeira]"
        case "/cadeira-antiga":
            return 302, "http://fotos/cadeira"
        case "/ir" if campos.get("para"):
            return 302, campos["para"].split("\n")[0].split("\r")[0]
    return 404, "Há /cadeira, /cadeira-antiga e /ir?para=<endereço>."


print("Site de fotos no ar.")
servir_http(responder).serve_forever()
