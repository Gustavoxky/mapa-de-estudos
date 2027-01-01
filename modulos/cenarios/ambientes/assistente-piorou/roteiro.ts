import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "assistente-piorou",
  nome: "O assistente que piorou sozinho",
  resumo: "Ninguém publicou nada, e a triagem de chamados piorou. A média caiu pouco, mas um tipo de cliente deixou de ser atendido. Ache a causa, conserte e prepare-se para o dia em que o modelo for aposentado. O modelo é simulado.",
  aula: "ia-17",
  minutos: 30,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "assistente", nome: "assistente", papel: "pede ao modelo a categoria de 5 chamados por segundo" },
    { id: "modelo", nome: "modelo", papel: "o provedor, com duas versões e um apelido" },
  ],
  acoes: [{ id: "aposentar", nome: "Aposentar a versão em uso", servico: "modelo", quando: "ligada", comando: ["exec", "-T", "modelo", "touch", "/sinais/aposentar"] }],
  etapas: [
    {
      titulo: "Abrir a média",
      objetivo: "Em /dados/registro.csv há três semanas de triagem, com a categoria dada e a certa. Descubra qual versão do modelo piorou e em qual categoria. Registre com relatar.",
      pistas: ["A média geral caiu menos de 10 pontos. Separe por categoria certa.", "O assistente pede sempre o mesmo nome. Veja também quem respondeu."],
      comandos: [{ onde: "assistente", texto: "awk -F, 'NR > 1 {n[$3 \" \" $6]++; if ($5 == $6) c[$3 \" \" $6]++} END {for (k in n) printf \"%-30s %3d%% de %d\\n\", k, 100 * c[k] / n[k], n[k]}' /dados/registro.csv | sort" }],
      pensar: "Quem quer cancelar é pouca gente, e é quem menos pode esperar. Que outras médias do seu painel escondem um grupo assim?",
    },
    {
      titulo: "Entender a resposta nova",
      objetivo: "O modelo novo acerta tanto quanto o antigo, mas às vezes responde de outro jeito. Mude /dados/interpretar.py para entender as duas versões. Uma resposta sem categoria conhecida deve continuar sendo um erro, nunca um palpite.",
      pistas: [
        "Peça uma resposta ao modelo e leia: há texto em volta, e as letras maiúsculas mudaram.",
        "Um erro em interpretar.py vira \"outros\" sem avisar ninguém. Foi isso que escondeu o problema.",
        "As categorias são cobranca, entrega, cancelamento, troca e elogio.",
      ],
      comandos: [
        { onde: "assistente", texto: "cat /dados/interpretar.py; python3 -c \"import sys, random; sys.path.append('/cenario'); import triagem; print(triagem.responder(triagem.NOVA, 'cancelamento', random.Random(1)))\"" },
        { onde: "assistente", texto: "printf '%s\\n' 'import json, re' '' 'CONHECIDAS = {\"cobranca\", \"entrega\", \"cancelamento\", \"troca\", \"elogio\"}' '' 'def interpretar(resposta):' '    dados = json.loads(re.search(r\"\\{.*\\}\", resposta, re.S)[0])' '    categoria = {k.lower(): v for k, v in dados.items()}[\"categoria\"].lower()' '    if categoria not in CONHECIDAS:' '        raise ValueError(categoria)' '    return categoria' > /dados/interpretar.py" },
      ],
      pensar: "Muitos provedores aceitam um esquema e garantem o formato da resposta. O que essa garantia cobre, e o que ela continua não cobrindo?",
    },
    {
      titulo: "Escolher quando mudar",
      objetivo: "Peça uma versão pelo nome, não pelo apelido, e defina outra como reserva. Então use o botão Aposentar a versão em uso: nenhum chamado pode ficar sem triagem.",
      pistas: ["ajustar mostra o modelo principal e a reserva.", "O botão aposenta a versão que o assistente estiver usando e devolve a anterior. Se algo falhar, acerte os ajustes e use-o de novo.", "A reserva só ajuda se o resto do sistema também a entende. Foi o que você garantiu na etapa anterior."],
      comandos: [{ onde: "assistente", texto: "ajustar modelo triagem-2026-11; ajustar reserva triagem-2026-06" }],
      pensar: "Fixar a versão troca uma surpresa por um prazo. Quem na sua equipe recebe o aviso de aposentadoria, e quanto tempo leva para avaliar a próxima versão?",
    },
  ],
};
