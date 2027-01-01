"""Resume em JSON os formatos do banco e a história de cada cópia."""
import json, sqlite3, time

copias, historia = {}, {}
for m in ("loja1", "loja2"):
    with open(f"/dados/em_uso.{m}") as f:
        versao = f.read().strip()
    espaco, le = {}, {}
    try:
        with open(f"/dados/versoes/{versao}.py") as f:
            exec(compile(f.read(), versao, "exec"), espaco)
    except Exception:
        pass
    for nome, pedido in {"antigo": {"total": 12.5}, "novo": {"total_centavos": 1250}}.items():
        try:
            le[nome] = espaco["ler"](pedido) == 12.5
        except Exception:
            le[nome] = False
    with open(f"/dados/eventos.{m}") as f:
        eventos = [(float(h), r == "erro", v, c) for h, r, v, c in (l.split() for l in f)]
    historia[m] = eventos
    desde = next((a[0] for a, b in zip(eventos[::-1], eventos[-2::-1]) if b[2] != a[2]), eventos[0][0])
    copias[m] = {"versao": versao, "le": le, "desde": desde, "grava": sorted({e[3] for e in eventos if e[0] > time.time() - 3})}

# quando começou a sequência atual de pedidos gravados no formato novo: antes dela, 5 segundos sem nenhum
novas = sorted(h for e in historia.values() for h, _, _, c in e if "total_centavos" in c)
inicio = novas[-1] if novas else None
for a, b in zip(novas[::-1], novas[-2::-1]):
    if a - b > 5:
        break
    inicio = b


def erros(desde):
    return sum(ruim for e in historia.values() for h, ruim, _, _ in e if h >= desde)


sql = "SELECT count(*) FILTER (WHERE dados->>'total' IS NOT NULL), count(*) FILTER (WHERE dados->>'total_centavos' IS NOT NULL), count(*) FILTER (WHERE dados->>'total_centavos' IS NULL) FROM pedidos"
antigos, novos, sem = sqlite3.connect("/dados/loja.db", timeout=5).execute(sql).fetchone()
print(json.dumps({
    "antigos": antigos, "novos": novos, "semCentavos": sem, "copias": copias, "gravouNovo": bool(novas), "haQuanto": time.time() - inicio if inicio else None,
    "errosAgora": erros(time.time() - 4), "errosNaEntrada": erros(inicio - 5) if inicio else 0, "errosNaVersao": erros(min(c["desde"] for c in copias.values()) - 5),
}))
