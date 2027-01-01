"""ver <token>                           mostra o que há dentro; não precisa de chave
montar '<cabeçalho>' '<dados>'        monta um token com esses dois JSONs, sem assinatura"""
import json, sys

from tokens import abrir, b64

match sys.argv[1:]:
    case ["ver", token] if token.count(".") == 2:
        for parte in token.split(".")[:2]:
            print(json.dumps(abrir(parte), ensure_ascii=False))
        print("assinatura:", token.split(".")[2] or "nenhuma")
    case ["montar", cabecalho, dados]:
        try:
            print(".".join(b64(json.dumps(json.loads(p)).encode()) for p in (cabecalho, dados)) + ".")
        except ValueError as e:
            sys.exit(f"Isso não é JSON: {e}")
    case _:
        sys.exit(__doc__)
