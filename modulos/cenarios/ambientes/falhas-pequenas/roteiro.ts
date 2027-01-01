import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "falhas-pequenas",
  nome: "A soma das falhas pequenas",
  resumo: "Um relatório com seis achados, nenhum grave, e todos adiados. Encadeie-os até virar gestor, ache o outro caminho e descubra quais duas correções fecham tudo.",
  aula: "pentest-18",
  minutos: 35,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "portal", nome: "portal", papel: "o portal, com as seis falhas do relatório" },
    { id: "pessoa", nome: "pessoa", papel: "o computador de quem testa" },
  ],
  acoes: [],
  etapas: [
    {
      titulo: "Encadear",
      objetivo: "Comece com uma sessão comum e entre em /gestao usando um convite antigo. Cada falha entrega o que a seguinte exige.",
      pistas: ["achados mostra o relatório. Para cada linha, anote o que ela exige e o que ela entrega.", "O convite exige um código. O relatório tem códigos, mas exige o dele. Quem entrega o do relatório?", "Crie a sessão com S=$(pedir -p portal/entrar nome=ana) e use sessao=$S nos pedidos seguintes."],
      comandos: [
        { onde: "pessoa", texto: "achados; pedir portal/pedido id=abc" },
        { onde: "pessoa", texto: "S=$(pedir -p portal/entrar nome=ana); R=$(pedir portal/pedido id=abc 2>&1 | grep -o 'rel-[0-9a-f]*'); C=$(pedir portal/relatorio codigo=$R | grep -o '^[0-9a-f]*,' | tr -d ,); pedir -p portal/convite sessao=$S codigo=$C; pedir portal/gestao sessao=$S" },
      ],
      pensar: "Quem classificou cada achado olhou um de cada vez. Como o relatório deveria apresentar os seis para que ninguém os adiasse?",
    },
    {
      titulo: "Achar o outro caminho",
      objetivo: "Existe um caminho até /gestao que não passa por convite nenhum. Entre por ele.",
      pistas: ["Releia o único achado de gravidade média.", "pedir -p portal/perfil sessao=$S nome=Bia troca o nome. Que outro campo uma conta tem?"],
      comandos: [{ onde: "pessoa", texto: "S=$(pedir -p portal/entrar nome=bia); pedir -p portal/perfil sessao=$S papel=gestor; pedir portal/gestao sessao=$S" }],
      pensar: "Depois de achar um caminho, é tentador parar. O que faz você continuar procurando em um teste de verdade?",
    },
    {
      titulo: "O menor corte",
      objetivo: "Há tempo para só duas correções nesta semana. Escolha as duas que não deixam nenhum caminho até /gestao. Convites novos e a troca de nome precisam continuar funcionando.",
      pistas: ["Desenhe os caminhos. Um ponto por onde passam vários vale mais que a entrada de um deles.", "Corrigir só o erro deixa a cópia entregar o mesmo código.", "corrigir e desfazer valem na hora, e dá para experimentar. O teste ataca o portal por todos os caminhos."],
      comandos: [{ onde: "pessoa", texto: "corrigir convite; corrigir perfil" }],
      pensar: "As quatro falhas que sobraram continuam lá. O que as transformaria em um caminho novo, e quem perceberia?",
    },
  ],
};
