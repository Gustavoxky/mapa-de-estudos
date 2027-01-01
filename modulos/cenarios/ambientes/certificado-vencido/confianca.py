"""Diz em JSON em quais raízes a loja confia e como foram os pagamentos. Roda na máquina loja."""
import json, re, time


def certificados(arquivo):
    try:
        with open(arquivo) as f:
            return {re.sub(r"\s", "", c) for c in re.findall("-----BEGIN CERTIFICATE-----(.*?)-----END", f.read(), re.S)}
    except OSError:
        return set()


tem = certificados("/loja/confiaveis.pem")
raizes = {nome: certificados(f"/raizes/{nome}.pem") for nome in ("antiga", "nova")}
with open("/loja/eventos") as f:
    eventos = [l.split() for l in f]
print(json.dumps({
    "confia": [n for n, c in raizes.items() if c <= tem], "outros": len(tem - raizes["antiga"] - raizes["nova"]),
    "ultimo": [int(eventos[-1][0]), eventos[-1][1]], "erros": [int(h) for h, r in eventos if r == "erro"][-2000:], "agora": int(time.time()),
}))
