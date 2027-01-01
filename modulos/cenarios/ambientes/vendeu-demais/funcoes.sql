CREATE ROLE loja LOGIN;
CREATE TABLE produtos (id int PRIMARY KEY, nome text NOT NULL, estoque int NOT NULL CHECK (estoque >= 0));
INSERT INTO produtos VALUES (1, 'teclado', 100), (2, 'mouse', 100);
CREATE TABLE promocoes (id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, tipo text NOT NULL, oferta int NOT NULL DEFAULT 100, fim timestamptz, deadlocks int, erros int);
CREATE TABLE vendas (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, promocao int NOT NULL REFERENCES promocoes, produto int NOT NULL REFERENCES produtos);

CREATE FUNCTION comprar(promo int, item int) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE resta int;
BEGIN
  SELECT estoque INTO resta FROM produtos WHERE id = item;
  IF resta <= 0 THEN RETURN false; END IF;
  PERFORM pg_sleep(0.01);  -- o resto do trabalho da compra
  UPDATE produtos SET estoque = resta - 1 WHERE id = item;
  INSERT INTO vendas (promocao, produto) VALUES (promo, item);
  RETURN true;
END $$;

-- Um kit leva uma unidade de cada item, ou nenhuma. Os itens vêm na ordem em que o cliente os pôs no carrinho.
CREATE FUNCTION comprar_kit(promo int, itens int[]) RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE item int;
BEGIN
  FOREACH item IN ARRAY itens LOOP
    UPDATE produtos SET estoque = estoque - 1 WHERE id = item AND estoque > 0;
    IF NOT FOUND THEN RAISE EXCEPTION 'esgotado'; END IF;
    INSERT INTO vendas (promocao, produto) VALUES (promo, item);
    PERFORM pg_sleep(0.005);  -- o resto do trabalho da compra
  END LOOP;
  RETURN true;
END $$;

GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO loja;
