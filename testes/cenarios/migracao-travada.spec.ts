import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar } = preparar("migracao-travada");

test("a migração trava a loja, e depois é feita com a loja no ar", async ({ page }) => {
  const erros = await subir(page, 4);
  await conferir(page, 0, /Nenhum ALTER TABLE espera/);
  await sugerido(page, 0, 0);
  await conferir(page, 0, /A loja parou/);
  await conferir(page, 1, /segura a fila inteira/);
  await sugerido(page, 1, 0);
  await expect(terminal(page, "banco")).toContainText("idle in transaction");
  await sugerido(page, 1, 1);
  await conferir(page, 1, /voltou a atender/);

  await conferir(page, 2, /ainda não existe/);
  await sugerido(page, 2, 0);
  await sugerido(page, 2, 1);
  await conferir(page, 2, /A coluna existe, e a loja atende/);

  await conferir(page, 3, /linhas ainda não têm/);
  await sugerido(page, 3, 0);
  await expect(terminal(page, "deploy")).toContainText("CREATE TRIGGER");
  // o caminho errado: a tabela toda em uma transação trava as linhas que a loja usa
  await digitar(page, "deploy", "psql -c 'UPDATE pedidos SET valor_centavos = valor * 100' & sleep 7; psql -c \"SELECT pg_cancel_backend(pid) FROM pg_stat_activity WHERE query LIKE 'UPDATE pedidos SET valor_c%'\"; wait");
  await expect(page.getByRole("button", { name: "Logs" })).toBeVisible();
  await expect(terminal(page, "deploy")).toContainText(/canceling statement|UPDATE \d/, { timeout: 30_000 });
  await sugerido(page, 3, 1);
  await conferir(page, 3, /ainda aceita NULL/, 90_000);
  await sugerido(page, 3, 2);
  await conferir(page, 3, /falta validá-la/);
  await sugerido(page, 3, 3);
  await conferir(page, 3, /Tudo preenchido, validado e no ar/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
