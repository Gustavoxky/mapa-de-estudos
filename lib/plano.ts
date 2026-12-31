export type Etapa = { quando: string; titulo: string; texto: string };

export const plano: Etapa[] = [
  {
    quando: "Mês 1",
    titulo: "Diagnóstico e durabilidade",
    texto: "Autoavaliação de Staff e principal, as aulas 6 a 13 de Engenharia de software e os laboratórios 1 e 14. Escolha o problema real que será o fio do ano.",
  },
  {
    quando: "Meses 2 e 3",
    titulo: "Transações e consenso",
    texto: "Laboratórios 2 e 3, com as aulas de Raft e serializabilidade de Artigos e fundamentos. Entregue: todos os testes verdes e uma página explicando por que o Raft é seguro.",
  },
  {
    quando: "Meses 4 e 5",
    titulo: "Banco replicado",
    texto: "As aulas de system design, o laboratório 8 e o projeto dos laboratórios. Entregue: o banco, os testes de falha e um relatório honesto do que ainda quebra.",
  },
  {
    quando: "Mês 6",
    titulo: "Verificação e falhas",
    texto: "Aulas 4 e 5 de Staff e principal, com TLA+, a trilha de Arquitetura de software e os laboratórios 13 e 18. Entregue: um fluxo crítico do trabalho modelado.",
  },
  {
    quando: "Mês 7",
    titulo: "Desempenho",
    texto: "Laboratório 6, as aulas avançadas de Engenharia de software, da 14 em diante, e a aula sobre a máquina por baixo do código. Entregue: uma melhoria medida em produção.",
  },
  {
    quando: "Meses 8 e 9",
    titulo: "IA",
    texto: "Laboratórios 4, 9 e 10, com a trilha de IA. Entregue: avaliações na CI de um produto real, com a regra de troca de modelo escrita.",
  },
  {
    quando: "Mês 10",
    titulo: "Estratégia",
    texto: "Aulas 2, 3 e 6 de Staff e principal, e os casos, da 10 em diante, um por semana. Entregue: estratégia do problema do ano aprovada por quem pode vetar.",
  },
  {
    quando: "Meses 11 e 12",
    titulo: "Segurança e legado",
    texto: "Laboratórios 5 e 12, a trilha de Arquitetura de soluções, os temas para 2027 e caso de garantia. Entregue: resultado medido do problema do ano e uma publicação.",
  },
  {
    quando: "Toda semana",
    titulo: "Segurança prática",
    texto: "Meses 1 a 6: trilha de Pentest, a loja do laboratório 7, o portal do laboratório 15 e os caminhos do laboratório 16, com ataque, correção e relatório. Meses 7 a 12: criptografia, com o inventário do laboratório 17, e segurança de memória, em Artigos e fundamentos.",
  },
  {
    quando: "Anos 2 e 3",
    titulo: "Pesquisa e criação",
    texto: "O programa de 24 meses da trilha. Escolha uma subárea, reproduza um artigo, estenda-o e envie uma contribuição própria.",
  },
];

export const semana: [string, string][] = [
  ["2 horas", "Aula ou capítulo novo. Feche o texto e explique com suas palavras."],
  ["3 a 4 horas", "Entrega do bloco. Tente antes de consultar a solução."],
  ["2 a 3 horas", "Laboratório de pentest."],
  ["1 hora", "Cartões, em sessões de 10 minutos por dia."],
];
