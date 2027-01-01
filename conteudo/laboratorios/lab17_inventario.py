"""Lab 17: inventario de criptografia e fila de migracao. So a biblioteca padrao, sem rede.

Nomes de algoritmo: "P-256", "P-384", "P-521", "Ed25519", "X25519", "ML-DSA-65", "RSA-2048"
(com o tamanho da chave) ou "RSA", quando o tamanho nao aparece.
"""


def ler_certificado(der):
    """{"nome", "emissor", "chave", "autoridade", "vence"} de um certificado X.509 em DER.

    nome e emissor: o CN, ou "" se nao houver. chave: o algoritmo da chave PUBLICA do dono, e nao o
    da assinatura; se nao conhecer, "desconhecido". autoridade: True so se a extensao de restricoes
    basicas (2.5.29.19) disser que sim. vence: um date.
    Qualquer entrada invalida ou cortada causa ValueError, e nenhum outro erro."""
    raise NotImplementedError


def varrer(arquivos):
    """arquivos: {caminho: texto}. Lista ordenada, sem repeticao, de (caminho, linha, uso, algoritmo).

    Linhas comecam em 1. Procure, em qualquer arquivo:
      certificados PEM, mesmo com recuo: uso "autoridade" ou "certificado", na linha do BEGIN.
        O que nao der para ler entra como ("certificado", "ilegivel").
      chaves publicas de SSH (ssh-ed25519, ssh-rsa, ecdsa-sha2-nistp256/384/521): uso "ssh".
      tokens JWT: uso "token", pelo campo alg do cabecalho.
    E, fora de arquivos .md e de comentarios (# no comeco da linha ou depois de espaco):
      os nomes ES256, ES384, ES512, EdDSA, RS256 e PS256 como palavra inteira: uso "token".
      ssl_ecdh_curve ou grupos_tls, com grupos separados por dois-pontos: uso "tls", um achado por
        grupo. Se algum grupo tiver MLKEM no nome, nenhum achado.
    HS256 nao entra: e simetrico. prime256v1 e secp384r1 sao P-256 e P-384."""
    raise NotImplementedError


def fila(arquivos, contexto, hoje):
    """(ordem, sem_dono). ordem: lista de (ultimo dia para comecar, caminho), do primeiro ao ultimo.

    contexto: {caminho: {"semanas": quanto demora a troca (>= 1), "publico": bool, "sigilo": anos,
               "depois_de": [caminhos que precisam terminar antes de este comecar]}}. So semanas e obrigatorio.
    Prazo de cada achado:
      hoje          ilegivel, desconhecido, RSA abaixo de 2048, e "tls" com sigilo de 5 anos ou mais
      15/03/2027    "autoridade" P-256 em arquivo publico
      31/12/2027    P-256, Ed25519 e X25519
      31/12/2028    os demais, menos ML-DSA-65, que nao tem prazo
    O arquivo tem o menor prazo dos seus achados, e precisa TERMINAR ate la. Quem vem antes de outro
    precisa terminar ate o comeco dele, mesmo sem achado proprio. Sem prazo nenhum, fica fora.
    sem_dono: arquivos com achado e sem contexto, em ordem. Dependencia circular causa ValueError."""
    raise NotImplementedError
