CREATE TABLE clientes (id bigint PRIMARY KEY, nome text NOT NULL);
CREATE TABLE telefones (cliente_id bigint, numero text);
CREATE TABLE pedidos (
  id         bigint PRIMARY KEY,
  empresa_id bigint NOT NULL DEFAULT 7,
  cliente_id bigint,
  dia        date DEFAULT '2026-03-07',
  total      int NOT NULL,
  pago       int NOT NULL DEFAULT 0,
  criado_em  timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE eventos (id text PRIMARY KEY, tipo text, corpo jsonb, publicado boolean DEFAULT false);
CREATE TABLE processadas (evento_id text PRIMARY KEY);
CREATE TABLE saldos (conta bigint PRIMARY KEY, valor int NOT NULL);
CREATE TABLE estoque (item bigint PRIMARY KEY, qtd int NOT NULL);
CREATE TABLE pagamentos (id text PRIMARY KEY, situacao text NOT NULL);
CREATE TABLE lugares (evento bigint, id text, pedido text, reservado_ate timestamptz, vendido boolean DEFAULT false, PRIMARY KEY (evento, id));

INSERT INTO clientes VALUES (1, 'Ana'), (2, 'Bia'), (3, 'Caio');
INSERT INTO telefones VALUES (1, '11'), (1, '22'), (3, '33');
INSERT INTO pedidos (id, empresa_id, cliente_id, dia, total, pago) VALUES
  (1, 7, 1, '2026-03-01', 100, 1), (2, 7, 1, '2026-03-05', 50, 1),
  (3, 8, 2, '2026-03-05', 70, 0),  (4, 8, NULL, '2026-03-06', 30, 1);
INSERT INTO saldos VALUES (7, 1000), (8, 500);
INSERT INTO estoque VALUES (9, 1);
INSERT INTO pagamentos VALUES ('pg-7', 'processando'), ('pg-8', 'recusado');
INSERT INTO lugares (evento, id) VALUES (1, 'F10'), (1, 'F11'), (1, 'F12');
