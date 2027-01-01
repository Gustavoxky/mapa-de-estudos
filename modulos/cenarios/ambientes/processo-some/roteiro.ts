import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "processo-some",
  nome: "O processo que some",
  resumo: "De tempos em tempos o serviço de recibos desaparece sem deixar nenhum erro no log, e leva junto os pedidos em andamento. Descubra quem o encerra, ache o vazamento e faça o serviço saber sair.",
  aula: "fundamentos-12",
  minutos: 30,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "recibos", nome: "recibos", papel: "gera recibos com o código de /app; 96 MB de memória" },
    { id: "loja", nome: "loja", papel: "pede 20 recibos por segundo" },
  ],
  acoes: [{ id: "publicar", nome: "Publicar de novo", servico: "recibos", quando: "ligada", comando: ["exec", "-T", "recibos", "bash", "/cenario/publicar.sh"] }],
  etapas: [
    {
      titulo: "Achar quem encerra e por quê",
      objetivo: "Acompanhe os logs até o processo sumir, em cerca de 30 segundos, e confirme quem o encerrou. Depois tire um retrato da memória quando ele já tiver pelo menos 20 MB em uso.",
      pistas: ["O código 137 é 128 + 9: o processo recebeu um SIGKILL e não teve chance de escrever nada.", "O kernel conta as mortes por falta de memória de cada contêiner em memory.events.", "retrato pede ao processo as linhas de código que mais seguram memória. Espere ele crescer antes."],
      comandos: [{ onde: "recibos", texto: "tail -n 3 /app/saidas; grep oom_kill /sys/fs/cgroup/memory.events; tail -n 3 /app/memoria" }, { onde: "recibos", texto: "retrato" }],
      pensar: "O supervisor religa o serviço em um segundo. Quanto tempo um vazamento assim ficaria escondido na sua empresa, e que gráfico o mostraria?",
    },
    {
      titulo: "Estancar o vazamento",
      objetivo: "Corrija /app/recibos.py e reinicie o processo. A memória precisa ficar estável por pelo menos 25 segundos.",
      pistas: ["O retrato aponta a linha que cria os textos. Quem os guarda está logo acima.", "Cada recibo ocupa cerca de 400 KB. Quantos cabem em 96 MB, com folga para o resto?", "O código só é lido quando o processo liga: reiniciar encerra o atual, e o supervisor liga outro."],
      comandos: [{ onde: "recibos", texto: "cat /app/recibos.py" }, { onde: "recibos", texto: "sed -i 's/maxsize=None/maxsize=50/' /app/recibos.py; reiniciar" }],
      pensar: "Um cache sem limite e um vazamento são a mesma coisa vista de ângulos diferentes. Quantos dicionários globais do seu sistema têm limite?",
    },
    {
      titulo: "Saber sair",
      objetivo: "Cada publicação também perde os pedidos em andamento, cerca de 10. Escreva a função de /app/desligar.py e use o botão Publicar de novo: nenhum pedido pode se perder.",
      pistas: ["Ao receber SIGTERM, o serviço já para de aceitar conexões e chama ao_desligar. Quando ela termina, o processo sai.", "servico.em_andamento chega a zero quando o último pedido recebe resposta. Cada um leva meio segundo."],
      comandos: [{ onde: "recibos", texto: "printf 'import asyncio\\nasync def ao_desligar(servico):\\n    while servico.em_andamento: await asyncio.sleep(0.1)\\n' > /app/desligar.py" }],
      pensar: "O orquestrador espera um prazo e então manda SIGKILL. O que acontece com um pedido que leva mais que isso, e por que saber sair não dispensa tornar os pedidos repetíveis?",
    },
  ],
};
