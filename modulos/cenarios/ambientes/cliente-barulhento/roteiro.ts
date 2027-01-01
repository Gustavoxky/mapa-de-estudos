import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "cliente-barulhento",
  nome: "Um cliente derruba os outros",
  resumo: "Doze empresas dividem o mesmo serviço, e onze reclamam de lentidão. Descubra quem ocupa tudo, faça a fila ser justa e ponha um limite que só atinja quem exagera.",
  aula: "arquitetura-9",
  minutos: 30,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [{ id: "servico", nome: "servico", papel: "4 trabalhadores e uma fila, para 12 empresas" }],
  acoes: [],
  etapas: [
    {
      titulo: "Achar quem ocupa",
      objetivo: "Descubra qual empresa usa quase todo o tempo dos trabalhadores e registre com relatar.",
      pistas: ["empresas mostra o último minuto. Espere uns 20 segundos depois de subir.", "Quem manda mais tarefas não é, necessariamente, quem ocupa mais."],
      comandos: [{ onde: "servico", texto: "empresas" }],
      pensar: "Seu painel mostra pedidos por segundo de cada cliente. Ele mostra quanto cada um consome?",
    },
    {
      titulo: "Fazer a fila ser justa",
      objetivo: "Mude /dados/escolher.py para que nenhuma empresa espere atrás de centenas de tarefas de outra. Uma empresa sozinha ainda deve poder usar os 4 trabalhadores.",
      pistas: ["Ordem de chegada parece justa, e entrega o serviço a quem chega mais.", "rodando diz quantos trabalhadores cada empresa ocupa. Quem deveria ser a próxima?", "No empate, respeite a ordem de chegada."],
      comandos: [{ onde: "servico", texto: "sed -i 's/    return 0/    return min(range(len(fila)), key=lambda i: (rodando.get(fila[i][\"cliente\"], 0), i))/' /dados/escolher.py; cat /dados/escolher.py" }],
      pensar: "Os trabalhadores ainda podem estar todos presos em tarefas de 600 ms quando a sua chega. O que mudaria se um deles ficasse sempre reservado?",
    },
    {
      titulo: "Recusar quem exagera",
      objetivo: "A fila continua cheia, e as outras empresas são recusadas na porta. Mude /dados/aceitar.py: só quem acumula tarefas demais recebe 429.",
      pistas: ["O limite de hoje olha o total, e por isso pune quem chegar depois.", "Até umas 15 tarefas esperando é normal para a empresa que manda muitas curtas. 60 já é demais.", "Mantenha também o limite total: ele protege a memória."],
      comandos: [{ onde: "servico", texto: "sed -i 's/return total < 400/return esperando < 30 and total < 400/' /dados/aceitar.py; cat /dados/aceitar.py" }],
      pensar: "A empresa recusada paga o maior contrato. O que você oferece a ela: um limite maior, uma fila própria ou um serviço separado?",
    },
  ],
};
