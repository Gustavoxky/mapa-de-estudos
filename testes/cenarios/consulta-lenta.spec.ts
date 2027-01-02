import { expect, test } from "@playwright/test";
import { docker, preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, plantao, maquina } = preparar("consulta-lenta");

test.describe.configure({ mode: "default" }); // os testes usam as mesmas máquinas

test("o índice inválido e as estatísticas velhas são achados pelo plano e corrigidos", async ({ page }) => {
  const erros = await subir(page, 2);
  await conferir(page, 0, /não usa nenhum índice por cliente/);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "banco")).toContainText("media_ms");
  await sugerido(page, 0, 1);
  await expect(terminal(page, "banco")).toContainText("INVALID");
  await sugerido(page, 0, 2);
  await conferir(page, 0, /A lista abre em até/, 30_000);

  await conferir(page, 1, /ainda não chegaram/);
  await page.getByRole("button", { name: "Importar os pedidos de hoje" }).click();
  await conferir(page, 1, /O painel leva até/, 30_000);
  await sugerido(page, 1, 0);
  await expect(terminal(page, "banco")).toContainText("loops=6000", { timeout: 20_000 }) /* uma volta por pedido: o laço que parecia barato */;
  await sugerido(page, 1, 1);
  await conferir(page, 1, /o painel abre em até/, 30_000);

  await conferir(page, 2, /só atualiza as estatísticas depois de/);
  await sugerido(page, 2, 0);
  await conferir(page, 2, /já basta/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});

// O conserto de cada causa do mesmo alerta. 013 R4: os das outras, juntos, não bastam.
const sql = (texto: string) => docker("exec", "-u", "postgres", maquina("banco"), "psql", "-Xqc", texto);
const refazer = () => sql("REINDEX INDEX CONCURRENTLY pedidos_cliente");
const liberar = () => sql("ALTER ROLE loja RESET ALL");
const completar = () => sql("CREATE INDEX CONCURRENTLY pedidos_cliente_todos ON pedidos (cliente, id)");

plantao(async (page, verificar) => {
  liberar(); // um índice completo novo resolveria também esta: é o mesmo que refazer o inválido
  await verificar(/O problema continua/);
  await sugerido(page, 0, 2);
});

plantao(async (_, verificar) => {
  refazer();
  completar();
  // com o superusuário, a mesma consulta é rápida
  expect(sql("EXPLAIN SELECT id, valor FROM pedidos WHERE cliente = 77 ORDER BY id DESC LIMIT 50")).toMatch(/Index Scan/);
  await verificar(/O problema continua/);
  liberar();
}, "consulta-lenta.ajuste");

plantao(async (_, verificar) => {
  refazer();
  liberar();
  await verificar(/O problema continua/);
  completar();
}, "consulta-lenta.parcial");
