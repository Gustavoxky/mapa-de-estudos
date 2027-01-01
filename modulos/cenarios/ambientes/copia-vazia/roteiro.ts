import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "copia-vazia",
  nome: "A cópia que não restaura",
  resumo: "Há 14 noites de cópias, e todas dizem ok. Descubra qual é a última que serve, conserte o programa que mente e escreva a prova que deveria rodar toda manhã.",
  aula: "solucoes-10",
  minutos: 35,
  download: "cerca de 160 MB na primeira vez",
  usuario: "postgres",
  servicos: [{ id: "banco", nome: "banco", papel: "o PostgreSQL da loja e as cópias, em /dados/copias" }],
  acoes: [],
  etapas: [
    {
      titulo: "Achar a última que serve",
      objetivo: "Em /dados/copias há um arquivo por noite, e /dados/copias.log diz que todos deram certo. Descubra o dia da cópia mais recente que restaura inteira e registre com relatar.",
      pistas: ["O tamanho elimina algumas, mas não basta: uma delas tem dados e foi cortada no meio.", "O fim de uma cópia do pg_dump tem uma linha própria.", "Restaure a candidata em um banco à parte: createdb teste; zcat arquivo | psql -v ON_ERROR_STOP=1 -d teste."],
      comandos: [{ onde: "banco", texto: "tail -n 3 /dados/copias.log; for f in /dados/copias/*.gz; do echo \"$(basename $f) $(stat -c %s $f) bytes, completa: $(zcat $f | tail -n 10 | grep -c 'dump complete')\"; done" }],
      pensar: "Quantos dias de vendas esta loja perderia hoje? Alguém na empresa sabe dizer esse número antes do desastre?",
    },
    {
      titulo: "Consertar o programa que mente",
      objetivo: "/dados/copiar.sh recebe o nome do arquivo e precisa fazer uma cópia completa, inclusive das tabelas que ainda vão nascer. Quando o banco não responde, deve terminar com erro e não deixar nenhum arquivo com aquele nome.",
      pistas: [
        "Tire o 2> /dev/null e rode: bash /dados/copiar.sh /tmp/a.sql.gz. Qual tabela o papel copiador não pode ler?",
        "Em a | b, o resultado é o de b. set -o pipefail muda isso.",
        "Escreva em um nome provisório e só renomeie no fim. Para as tabelas futuras, veja o papel pg_read_all_data.",
      ],
      comandos: [
        { onde: "banco", texto: "pg_dump -U copiador loja > /dev/null; psql -c 'GRANT pg_read_all_data TO copiador'" },
        { onde: "banco", texto: "printf '%s\\n' '#!/bin/bash' 'set -euo pipefail' 'trap '\\''rm -f \"$1.parcial\"'\\'' EXIT' 'pg_dump -U copiador loja | gzip > \"$1.parcial\"' 'mv \"$1.parcial\" \"$1\"' 'echo \"$(date) cópia ok: $1\" >> /dados/copias.log' > /dados/copiar.sh; cat /dados/copiar.sh" },
      ],
      pensar: "Agora o programa termina com erro. Quem fica sabendo às 2 da manhã, e quem percebe se ele simplesmente parar de rodar?",
    },
    {
      titulo: "Provar toda manhã",
      objetivo: "Escreva /dados/provar.sh, que recebe uma cópia, restaura em um banco à parte e só termina sem erro se ela servir. Vou testá-lo com uma cópia boa e quatro ruins: cortada, vazia, corrompida e com a tabela de pagamentos sem linhas.",
      pistas: ["createdb, zcat | psql com ON_ERROR_STOP, conferir e dropdb no fim, mesmo quando falha.", "Restaurar sem erro não prova que há dados. Conte as linhas de clientes, pedidos e pagamentos.", "Uma cópia cortada perto do fim pode restaurar quase tudo. A linha final do pg_dump resolve esse caso."],
      comandos: [{ onde: "banco", texto: "printf '%s\\n' 'set -euo pipefail' 'zcat \"$1\" | tail -n 10 | grep -q \"database dump complete\"' 'trap \"dropdb --if-exists --force prova\" EXIT' 'createdb prova' 'zcat \"$1\" | psql -Xq -v ON_ERROR_STOP=1 -d prova > /dev/null' 'for t in clientes pedidos pagamentos; do' '  [ \"$(psql -XAt -d prova -c \"SELECT count(*) > 0 FROM $t\")\" = t ]' 'done' > /dados/provar.sh; cat /dados/provar.sh" }],
      pensar: "As cópias estão na mesma máquina que o banco. Contra quais desastres elas ainda não servem para nada?",
    },
  ],
};
