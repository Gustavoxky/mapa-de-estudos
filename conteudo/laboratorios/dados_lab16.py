"""A empresa ficticia do lab 16: o que um inventario de diretorio, nuvem e publicacao mostraria.

Cada fato e uma tupla. Quem controla "x" ganha o que esta depois da seta:
  ("membro", x, grupo)             x -> grupo
  ("administra", x, maquina)       x -> maquina
  ("sessao", conta, maquina)       maquina -> conta      a conta deixou credencial ali
  ("redefine", x, conta)           x -> conta            pode trocar a senha dela
  ("senha_fraca", conta)           "todos" -> conta      conta de servico com senha adivinhavel
  ("escreve", x, repositorio)      x -> repositorio
  ("segredo", lugar, conta)        lugar -> conta        a credencial esta guardada no lugar
  ("confia_ci", papel, padrao)     repositorio -> papel  se o nome casa com o padrao; "*" so no fim
Dois ganhos exigem DOIS fatos ao mesmo tempo:
  ("pode_assumir", x, papel) com ("confia", papel, x)    x -> papel
  ("entrega", x, papel) com ("executa", x)               x -> papel   cria algo que roda como o papel
"""

FATOS = {
    # pessoas e grupos
    ("membro", "estagio", "todos"), ("membro", "bia", "todos"), ("membro", "caio", "todos"),
    ("membro", "dora", "todos"), ("membro", "dora-adm", "administradores do dominio"),
    ("membro", "estagio", "suporte n1"), ("membro", "bia", "desenvolvedores"),
    ("membro", "caio", "plataforma"), ("membro", "suporte n1", "leitores do painel"),
    # maquinas
    ("administra", "suporte n1", "pc-recepcao"), ("administra", "svc-inventario", "srv-arquivos"),
    ("administra", "plataforma", "srv-publicacao"), ("administra", "administradores do dominio", "srv-dominio"),
    ("sessao", "caio", "pc-recepcao"), ("sessao", "dora-adm", "srv-arquivos"), ("sessao", "bia", "pc-bia"),
    # contas de servico e delegacoes esquecidas
    ("senha_fraca", "svc-inventario"), ("redefine", "suporte n1", "bia"), ("redefine", "rh", "estagio"),
    ("segredo", "srv-publicacao", "svc-publicacao"), ("redefine", "svc-publicacao", "dora-adm"),
    # repositorios e publicacao
    ("escreve", "internet", "repo:qualquer/um"), ("escreve", "desenvolvedores", "repo:empresa/site"),
    ("escreve", "plataforma", "repo:empresa/infra"),
    ("confia_ci", "papel-site", "repo:empresa/site"), ("confia_ci", "papel-infra", "repo:empresa/*"),
    ("confia_ci", "papel-testes", "repo:*"), ("confia_ci", "papel-infra", "repo:empresa/infra"),
    # nuvem
    ("pode_assumir", "papel-testes", "papel-dados"), ("confia", "papel-dados", "papel-infra"),
    ("pode_assumir", "papel-site", "papel-infra"),
    ("pode_assumir", "papel-testes", "papel-infra"), ("confia", "papel-infra", "papel-testes"),
    ("entrega", "papel-infra", "papel-producao"), ("executa", "papel-infra"),
    ("entrega", "papel-testes", "papel-producao"),
    ("segredo", "papel-site", "conta-do-banco-de-testes"),
    ("membro", "papel-producao", "nuvem inteira"),
}

# Sem estes a empresa nao funciona: nao podem ser removidos.
INTOCAVEIS = {f for f in FATOS if f[0] in ("membro", "escreve", "executa")} | {
    ("administra", "administradores do dominio", "srv-dominio"), ("administra", "suporte n1", "pc-recepcao"),
    ("entrega", "papel-infra", "papel-producao"), ("confia_ci", "papel-site", "repo:empresa/site"),
    ("confia_ci", "papel-infra", "repo:empresa/infra"),
}

INICIOS = ("internet", "estagio")
ALVOS = ("administradores do dominio", "nuvem inteira")
