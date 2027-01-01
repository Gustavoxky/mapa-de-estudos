-- Os pedidos de hoje chegam de um parceiro, todos de uma vez, já com o envio marcado.
BEGIN;
INSERT INTO pedidos (cliente, dia, valor, nota) SELECT 1 + (i * 7919) % 40000, current_date, i % 900, 3000000 + i FROM generate_series(1, 6000) i;
INSERT INTO envios SELECT 3000000 + i, current_date, 'Cidade ' || i % 50 FROM generate_series(1, 6000) i;
COMMIT;
