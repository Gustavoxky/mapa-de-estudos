import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "certificado-vencido",
  nome: "O certificado venceu",
  resumo: "A renovação automática rodou, o arquivo no disco é novo, e mesmo assim ninguém consegue pagar. Ponha o serviço no ar, conserte a rotina e troque a raiz de confiança sem perder um pagamento.",
  aula: "futuro-18",
  minutos: 30,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "pagamento", nome: "pagamento", papel: "só atende por TLS; certificado em /certs/servidor.pem" },
    { id: "loja", nome: "loja", papel: "paga duas vezes por segundo; confia em /loja/confiaveis.pem" },
  ],
  acoes: [{ id: "renovar", nome: "Rodar a renovação", servico: "pagamento", quando: "ligada", comando: ["exec", "-T", "pagamento", "bash", "/cenario/renovar.sh"] }],
  etapas: [
    {
      titulo: "Voltar a receber",
      objetivo: "Compare o certificado que o servidor apresenta com o que está no disco e faça a loja voltar a pagar, sem desligar a verificação dela.",
      pistas: [
        "O servidor lê o arquivo ao ligar e quando recebe SIGHUP. O processo principal da máquina é o 1, e ele repassa o sinal.",
        "Se o erro mudar, você avançou. Leia o novo.",
        "A loja conhece só a raiz. Quem precisa enviar o certificado intermediário, que liga um ao outro, é o servidor.",
      ],
      comandos: [
        { onde: "pagamento", texto: "openssl s_client -connect localhost:8443 </dev/null 2>/dev/null | openssl x509 -noout -enddate; openssl x509 -in /certs/servidor.pem -noout -enddate" },
        { onde: "pagamento", texto: "kill -HUP 1" },
        { onde: "pagamento", texto: "cat /certs/intermediaria.pem >> /certs/servidor.pem; kill -HUP 1" },
      ],
      pensar: "Um alerta que olhasse o arquivo diria que estava tudo certo. De onde a sua monitoração deveria medir o vencimento?",
    },
    {
      titulo: "Consertar a rotina",
      objetivo: "A próxima renovação repetiria a falha. Crie /certs/depois.sh, que a rotina executa no fim, e use o botão Rodar a renovação para provar que ninguém mais precisa intervir.",
      pistas: ["Leia /cenario/renovar.sh: a autoridade entrega o intermediário em outro arquivo.", "O script só precisa repetir o que você fez à mão."],
      comandos: [{ onde: "pagamento", texto: "printf 'cat /certs/intermediaria.pem >> /certs/servidor.pem\\nkill -HUP 1\\n' > /certs/depois.sh" }],
      pensar: "Com certificados de 47 dias, isso acontece umas oito vezes por ano em cada serviço. Quais dos seus ainda dependem de alguém lembrar?",
    },
    {
      titulo: "Trocar a raiz sem parar",
      objetivo: "A raiz antiga vence em 6 dias. Passe o servidor para a autoridade nova, com renovar nova, e faça a loja confiar só nela. Nenhum pagamento pode falhar durante a troca.",
      pistas: [
        "As duas raízes estão em /raizes, na loja. O arquivo de confiança aceita mais de uma.",
        "Pense em quem precisa mudar primeiro. Deve haver um período em que as duas valem.",
        "Se algum pagamento falhar, volte à antiga com renovar antiga, confie nas duas e repita.",
      ],
      comandos: [
        { onde: "loja", texto: "cat /raizes/nova.pem >> /loja/confiaveis.pem" },
        { onde: "pagamento", texto: "renovar nova" },
        { onde: "loja", texto: "cp /raizes/nova.pem /loja/confiaveis.pem" },
      ],
      pensar: "Aqui há um cliente, e é seu. Com aplicativos instalados e parceiros, quanto tempo as duas raízes precisariam conviver, e como você saberia que já pode retirar a antiga?",
    },
  ],
};
