import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "dois-lideres",
  nome: "Dois líderes",
  resumo: "Só um agendador pode gravar por vez, e há uma trava com validade para garantir isso. Congele o líder por alguns segundos e veja a garantia falhar. Depois faça o depósito se defender.",
  aula: "fundamentos-17",
  minutos: 25,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "deposito", nome: "deposito", papel: "guarda a trava e recebe as gravações" },
    { id: "agendador1", nome: "agendador1", papel: "disputa a liderança; o líder grava uma vez por segundo" },
    { id: "agendador2", nome: "agendador2", papel: "a outra cópia do mesmo programa" },
  ],
  acoes: [{ id: "congelar", nome: "Congelar o líder", servico: "deposito", quando: "ligada", comando: ["exec", "-T", "deposito", "touch", "/sinais/congelar"] }],
  etapas: [
    {
      titulo: "Ver a garantia falhar",
      objetivo: "Use o botão Congelar o líder e acompanhe os logs das três máquinas por uns 20 segundos, até o líder antigo acordar.",
      pistas: ["Congelar imita uma pausa longa do coletor de lixo ou da máquina virtual: o processo não executa nada e não percebe que o tempo passou.", "Em /deposito/gravacoes, cada linha tem a hora, o token de quem gravou, o maior token já visto, se foi aceita e quem gravou."],
      comandos: [{ onde: "deposito", texto: "awk '$2 < $3' /deposito/gravacoes" }],
      pensar: "O líder poderia olhar o relógio logo antes de gravar. Por que isso diminui o risco e não o elimina?",
    },
    {
      titulo: "Fazer o depósito se defender",
      objetivo: "Mude /deposito/regra.py para recusar quem já foi substituído. Depois congele o líder de novo: a gravação atrasada precisa ser recusada, e o líder atual precisa continuar gravando.",
      pistas: ["Cada liderança recebe um número maior que o anterior. Quem dormiu acorda com um número antigo.", "O líder atual grava várias vezes com o mesmo número."],
      comandos: [{ onde: "deposito", texto: "sed -i 's/return True/return token >= maior/' /deposito/regra.py" }],
      pensar: "Isso exige que o recurso protegido saiba comparar números. O que você faria se ele fosse uma API de terceiros ou um envio de e-mail?",
    },
    {
      titulo: "Diminuir o buraco",
      objetivo: "Enquanto a liderança do congelado não vence, ninguém grava: são quase 15 segundos parados. Ajuste a validade e a renovação para que a parada não passe de 6 segundos, sem que a liderança troque à toa.",
      pistas: ["ajustar, em qualquer agendador, vale para os dois. O valor novo entra na próxima renovação: espere alguns segundos antes de congelar.", "Se a validade for menor que o intervalo de renovação, o líder perde o posto sem ter falhado."],
      comandos: [{ onde: "agendador1", texto: "ajustar validade 4; ajustar renovar_a_cada 1" }],
      pensar: "Com a validade curta, qualquer lentidão da rede derruba um líder saudável. Agora que o depósito se defende, quanto custa uma troca desnecessária?",
    },
  ],
};
