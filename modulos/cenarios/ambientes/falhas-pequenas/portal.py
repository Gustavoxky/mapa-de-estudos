"""O portal. Cada falha de achados.txt existe de verdade e some quando está em /dados/corrigidas."""
import os, secrets

from comum import anotar, gravar, ler
from web import Recusa, servir_http

if not os.path.exists("/dados/segredos"):
    gravar("/dados/segredos", {"relatorio": f"rel-{secrets.token_hex(4)}", "antigo": secrets.token_hex(4), "novo": secrets.token_hex(4)})
segredos, contas = ler("/dados/segredos"), {}


def aberta(falha):
    return falha not in ler("/dados/corrigidas", [])


def conta(campos):
    c = contas.get(campos.get("sessao"))
    if not c:
        raise Recusa(401, "Sessão desconhecida. Comece por POST /entrar, com nome.")
    return c


def responder(metodo, caminho, campos):
    match metodo, caminho:
        case "POST", "/entrar":
            sessao = secrets.token_hex(4)
            contas[sessao] = {"nome": campos.get("nome", "anônimo"), "papel": "comum", "via": None}
            return sessao
        case "GET", "/pedido":
            if campos.get("id", "").isdecimal():
                return f"Pedido {campos['id']}: entregue."
            return 500, f"ValueError em pedidos.py, linha 41, ao gravar em /relatorio?codigo={segredos['relatorio']}" if aberta("erro") else "Erro interno."
        case "GET", "/copia/config.txt" if aberta("copia"):
            return f"ambiente = producao\nrelatorio_diario = {segredos['relatorio']}"
        case "GET", "/relatorio":
            if not aberta("relatorio") and conta(campos)["papel"] != "gestor":
                raise Recusa(403, "Só gestores veem relatórios.")
            if campos.get("codigo") != segredos["relatorio"]:
                raise Recusa(404, "Não há relatório com esse código.")
            return f"Convites de gestor não usados:\n{segredos['antigo']}, enviado há 412 dias"
        case "POST", "/convite":
            c = conta(campos)
            if campos.get("codigo") == segredos["novo"] or campos.get("codigo") == segredos["antigo"] and aberta("convite"):
                c.update(papel="gestor", via="convite")
                return "Convite aceito. Papel: gestor."
            raise Recusa(403, "Convite vencido ou desconhecido.")
        case "POST", "/perfil":
            c = conta(campos)
            c.update({k: v for k, v in campos.items() if k == "nome" or k == "papel" and aberta("perfil")})
            if "papel" in campos and aberta("perfil"):
                c["via"] = "perfil"
            return f"Nome: {c['nome']}. Papel: {c['papel']}."
        case "GET", "/gestao":
            c = conta(campos)
            if c["papel"] != "gestor":
                raise Recusa(403, f"{c['nome']} tem o papel {c['papel']}. Só gestores entram.")
            anotar("/dados/entradas", via=c["via"])
            print(f"{c['nome']} entrou na gestão. Virou gestor por: {c['via']}.")
            return "Bem-vindo à gestão."
        case "GET", "/versao" if aberta("versao"):
            return "portal 4.2.1"
    return 404, "Não há nada aqui."


servidor = servir_http(responder)
gravar("/dados/pronta", "sim")
print("Portal no ar.")
servidor.serve_forever()
