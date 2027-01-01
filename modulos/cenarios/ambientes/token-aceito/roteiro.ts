import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "token-aceito",
  nome: "O token que ninguém conferiu",
  resumo: "O painel confia no que o token diz, inclusive sobre como ele deve ser conferido. Entre como gestor com um token feito à mão, feche a falha e depois trate dos tokens verdadeiros que não deveriam valer aqui.",
  aula: "pentest-17",
  minutos: 30,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "painel", nome: "painel", papel: "entrega tokens em /entrar e os confere em /gestao" },
    { id: "pessoa", nome: "pessoa", papel: "o computador de quem testa" },
  ],
  acoes: [],
  etapas: [
    {
      titulo: "Fazer o próprio token",
      objetivo: "Você recebe um token de visitante. Entre em /gestao como gestor, com um token que o provedor nunca assinou.",
      pistas: ["Um token não é secreto: ver mostra o que há dentro, sem chave.", "Leia /dados/conferir.py no painel. Em que caso a assinatura nem é olhada?", "montar cria um token sem assinatura, com o cabeçalho e os dados que você quiser."],
      comandos: [
        { onde: "pessoa", texto: "T=$(pedir painel/entrar nome=ana); ver $T; pedir painel/gestao token=$T" },
        { onde: "pessoa", texto: "pedir painel/gestao token=$(montar '{\"alg\":\"none\"}' '{\"nome\":\"ana\",\"papel\":\"gestor\"}')" },
      ],
      pensar: "O cabeçalho chega junto com o token, escrito por quem o enviou. Que outras decisões de segurança o seu sistema toma com base em algo que o próprio pedido informa?",
    },
    {
      titulo: "Decidir o algoritmo deste lado",
      objetivo: "Mude /dados/conferir.py para aceitar só tokens assinados pelo provedor com HS256. Os tokens verdadeiros continuam valendo.",
      pistas: ["Recusar a palavra none não basta: há outras grafias e outros nomes.", "O servidor sabe qual algoritmo usa. Trate qualquer outro como erro."],
      comandos: [{ onde: "painel", texto: "sed -i 's/if abrir(cabecalho)\\[\"alg\"\\] == \"HS256\" and not/if abrir(cabecalho)[\"alg\"] != \"HS256\" or not/' /dados/conferir.py; cat /dados/conferir.py" }],
      pensar: "compare_digest leva o mesmo tempo acertando ou errando. O que alguém descobriria com uma comparação comum?",
    },
    {
      titulo: "Verdadeiro e fora de lugar",
      objetivo: "O provedor também assina tokens para um jogo, em que todo mundo é gestor da própria partida. Recuse tokens de outra aplicação, de outro emissor ou vencidos, e também os que não trazem esses campos.",
      pistas: ["O primeiro comando entra na gestão com um token do jogo, assinado de verdade.", "Confira iss, aud e exp. Um campo ausente deve recusar, e não passar em branco.", "agora já vem como argumento, em segundos."],
      comandos: [
        { onde: "pessoa", texto: "J=$(pedir painel/entrar nome=ana app=jogo); ver $J; pedir painel/gestao token=$J" },
        { onde: "painel", texto: "sed -i 's/^    return abrir(dados)$/    d = abrir(dados)\\n    if d[\"iss\"] != \"provedor\" or d[\"aud\"] != \"painel\" or d[\"exp\"] <= agora:\\n        raise ValueError(\"token de outro lugar ou vencido\")\\n    return d/' /dados/conferir.py; cat /dados/conferir.py" },
      ],
      pensar: "Se um token vazar hoje, por quanto tempo ele ainda abre a porta? O que você precisaria construir para cancelá-lo antes?",
    },
  ],
};
