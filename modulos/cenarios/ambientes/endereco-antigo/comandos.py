"""apontar <antigo|novo> [ttl]   muda o registro pagamento.loja; sem ttl, mantém o atual
consultar                     pergunta ao DNS, como um cliente faria
idade <segundos>              na loja2, a idade máxima de uma conexão (0 é nunca trocar)
quem                          quem atendeu cada loja nos últimos 5 segundos"""
import collections, os, sys, time

from nomes import perguntar


def gravar(arquivo, texto):
    with open(arquivo + ".novo", "w") as f:
        f.write(texto)
    os.replace(arquivo + ".novo", arquivo)


match sys.argv[1:]:
    case ["apontar", "antigo" | "novo" as servidor, *resto] if len(resto) < 2 and all(r.isdecimal() and 0 < int(r) <= 3600 for r in resto):
        with open("/zona/pagamento") as f:
            ttl = resto[0] if resto else f.read().split()[1]
        gravar("/zona/pagamento", f"{servidor} {ttl}\n")
        print(f"pagamento.loja aponta para {servidor}, com TTL de {ttl} segundos.")
    case ["consultar"]:
        print("pagamento.loja: endereço %s, TTL %d" % perguntar("pagamento.loja"))
    case ["idade", n] if n.isdecimal():
        gravar("/contas/idade", n)
        print(f"Conexões da loja2: {'sem idade máxima' if n == '0' else f'no máximo {n} segundos'}.")
    case ["quem"]:
        for loja in ("loja1", "loja2"):
            with open(f"/contas/{loja}") as f:
                ultimos = [l.split() for l in f.readlines()[-60:]]
            print(loja, dict(collections.Counter(q.replace("-", "erro") for h, _, q in ultimos if float(h) > time.time() - 5)))
    case _:
        sys.exit(__doc__)
