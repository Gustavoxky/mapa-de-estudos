import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "vendeu-demais",
  nome: "Vendeu o que não tinha",
  resumo: "Cem teclados em promoção, oito compradores ao mesmo tempo e mais de trezentas vendas confirmadas. Feche a corrida no estoque e depois resolva os deadlocks que aparecem quando a compra tem dois itens.",
  aula: "engenharia-15",
  minutos: 25,
  download: "cerca de 160 MB na primeira vez",
  usuario: "postgres",
  servicos: [
    { id: "banco", nome: "banco", papel: "PostgreSQL 18; as compras são as funções comprar e comprar_kit" },
    { id: "loja", nome: "loja", papel: "solta 8 compradores quando uma promoção abre" },
  ],
  acoes: [
    { id: "unidade", nome: "Abrir a promoção", servico: "loja", quando: "ligada", comando: ["exec", "-T", "-u", "postgres", "loja", "sh", "-c", "echo unidade > /loja/abrir"] },
    { id: "kit", nome: "Abrir a promoção de kits", servico: "loja", quando: "ligada", comando: ["exec", "-T", "-u", "postgres", "loja", "sh", "-c", "echo kit > /loja/abrir"] },
  ],
  etapas: [
    {
      titulo: "Ver a venda a mais",
      objetivo: "Use o botão Abrir a promoção. Compare as vendas com a oferta e com o estoque que sobrou, e explique por que o CHECK (estoque >= 0) não impediu nada.",
      pistas: ["Cada promoção repõe 100 unidades. O resultado aparece nos logs da loja.", "Leia a função comprar. Entre ler o estoque e gravá-lo, o que os outros sete compradores estão fazendo?"],
      comandos: [
        { onde: "banco", texto: "psql -c \"SELECT p.id, tipo, oferta, count(v.id) AS vendidas FROM promocoes p LEFT JOIN vendas v ON v.promocao = p.id GROUP BY p.id ORDER BY p.id\" -c \"SELECT * FROM produtos\"" },
        { onde: "banco", texto: "psql -c \"\\sf comprar\"" },
      ],
      pensar: "Este código passa em qualquer teste com um usuário só. Que teste o teria reprovado?",
    },
    {
      titulo: "Fechar a corrida",
      objetivo: "Reescreva a função comprar e abra a promoção de novo. Ela deve vender exatamente as 100 unidades.",
      pistas: [
        "Um UPDATE trava a linha e lê o valor mais recente. Ele pode verificar e descontar em um passo só.",
        "SELECT ... FOR UPDATE também funciona. Com isolamento serializável, alguém precisa repetir as compras recusadas.",
      ],
      comandos: [{ onde: "banco", texto: "psql -c \"CREATE OR REPLACE FUNCTION comprar(promo int, item int) RETURNS boolean LANGUAGE plpgsql AS \\$\\$ BEGIN UPDATE produtos SET estoque = estoque - 1 WHERE id = item AND estoque > 0; IF NOT FOUND THEN RETURN false; END IF; INSERT INTO vendas (promocao, produto) VALUES (promo, item); RETURN true; END \\$\\$\"" }],
      pensar: "Agora todos esperam pela mesma linha. Quantas vendas por segundo ela aguenta se cada compra a segura por 10 ms? E se houver uma chamada externa no meio da transação?",
    },
    {
      titulo: "Dois itens, nenhum deadlock",
      objetivo: "Use o botão Abrir a promoção de kits e espere ela terminar. Depois faça a função comprar_kit vender os 100 kits sem nenhum deadlock.",
      pistas: [
        "Metade dos clientes põe o teclado primeiro; a outra metade, o mouse. Desenhe quem espera por quem.",
        "Se todos travarem os itens na mesma ordem, o ciclo não se forma. A ordem do carrinho não precisa ser a ordem das travas.",
        "A promoção de kits demora alguns segundos: cada deadlock só é percebido depois de 200 ms.",
      ],
      comandos: [
        { onde: "banco", texto: "psql -c \"\\sf comprar_kit\"" },
        { onde: "banco", texto: "psql -Atc \"SELECT replace(pg_get_functiondef('comprar_kit'::regproc), 'IN ARRAY itens LOOP', 'IN ARRAY ARRAY(SELECT i FROM unnest(itens) i ORDER BY i) LOOP')\" | psql" },
      ],
      pensar: "Tentar de novo depois do deadlock também vende tudo. Em que situação você ficaria com a nova tentativa em vez de ordenar as travas?",
    },
  ],
};
