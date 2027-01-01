import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "endereco-antigo",
  nome: "Metade no endereço antigo",
  resumo: "O pagamento mudou de servidor, e o DNS já aponta para o novo. Uma loja demora a perceber, e a outra não percebe nunca. Descubra quem segura o endereço antigo e prepare uma troca que funcione em segundos.",
  aula: "solucoes-10",
  minutos: 25,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "dns", nome: "dns", papel: "responde por pagamento.loja, com validade de 40 segundos" },
    { id: "loja1", nome: "loja1", papel: "abre uma conexão para cada pagamento" },
    { id: "loja2", nome: "loja2", papel: "reaproveita a mesma conexão, para ganhar tempo" },
    { id: "antigo", nome: "antigo", papel: "o servidor de pagamento que vai ser aposentado" },
    { id: "novo", nome: "novo", papel: "o servidor que entra no lugar" },
  ],
  acoes: [
    { id: "derrubar", nome: "Derrubar", servico: "novo", quando: "ligada", comando: ["stop", "-t", "1", "novo"] },
    { id: "religar", nome: "Religar", servico: "novo", quando: "desligada", comando: ["start", "novo"] },
  ],
  etapas: [
    {
      titulo: "Mudar o endereço",
      objetivo: "Aponte pagamento.loja para o servidor novo e acompanhe quem atende cada loja, por pelo menos 40 segundos.",
      pistas: ["apontar muda o registro, na máquina dns. quem mostra quem atendeu cada loja nos últimos 5 segundos.", "A resposta do DNS vale por um tempo, o TTL. Quem perguntou pouco antes da mudança só pergunta de novo quando ela vence."],
      comandos: [{ onde: "dns", texto: "consultar; apontar novo" }, { onde: "dns", texto: "quem" }],
      pensar: "Se você desligasse o servidor antigo agora, qual das duas lojas sentiria? O que você mediria, antes de desligar, para ter certeza de que ninguém mais o usa?",
    },
    {
      titulo: "Soltar quem não percebe",
      objetivo: "A loja2 continua no servidor antigo, e vai continuar. Faça-a mudar sem reiniciá-la nem derrubar o antigo, e de um jeito que resolva também a próxima troca.",
      pistas: ["O DNS só é consultado quando se abre uma conexão. Quando a loja2 abre uma?", "idade, na loja2, define por quanto tempo uma conexão pode ser reaproveitada."],
      comandos: [{ onde: "loja2", texto: "idade 5" }, { onde: "loja2", texto: "quem" }],
      pensar: "Os pools de conexão e os clientes HTTP dos seus serviços têm idade máxima? E o que faz o ambiente de execução da sua linguagem com a resposta do DNS?",
    },
    {
      titulo: "Trocar em segundos",
      objetivo: "Prepare-se para uma emergência: depois que o registro mudar, as duas lojas devem chegar ao outro servidor em até 8 segundos. Então use o botão Derrubar, no servidor novo, e aponte de volta para o antigo.",
      pistas: ["Diminuir o TTL na hora da emergência não ajuda quem guardou a resposta antes, com o valor antigo.", "Depois de mudar o TTL, espere o anterior vencer: 40 segundos.", "Se não deu certo, religue o novo, aponte para ele, espere as lojas mudarem e repita."],
      comandos: [{ onde: "dns", texto: "apontar novo 3" }, { onde: "dns", texto: "apontar antigo" }],
      pensar: "Um TTL de 3 segundos o ano inteiro tem um preço: o DNS passa a ser consultado o tempo todo, e a queda dele aparece na hora. Onde você poria a troca, se não fosse no DNS?",
    },
  ],
};
