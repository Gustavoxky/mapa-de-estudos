import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido } = preparar("apagaram-os-pedidos");

test("os pedidos voltam do instante anterior ao erro, sem perder os que chegaram depois", async ({ page }) => {
  const erros = await subir(page, 3);
  const limpar = () => page.getByRole("button", { name: "Rodar a limpeza" }).click();
  await conferir(page, 0, /Nenhum pedido sumiu/);
  await limpar();
  await conferir(page, 0, /^Faltam [\d.]+ pedidos/);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "banco")).toContainText(/DELETE FROM pedidos/);
  await conferir(page, 1, /não responde/);
  for (const n of [0, 1, 2]) await sugerido(page, 1, n);
  await expect(terminal(page, "recuperacao")).toContainText("Banco recuperado", { timeout: 30_000 });
  await conferir(page, 1, /todos os pedidos que sumiram/);
  await conferir(page, 2, /Ainda faltam/);
  await sugerido(page, 2, 0);
  await conferir(page, 2, /os antigos e os novos/);
  await conferir(page, 3, /ainda apaga pedidos pagos/);
  await sugerido(page, 3, 0);
  await conferir(page, 3, /só alcança os cancelados/);
  await limpar();
  await page.waitForTimeout(2000);
  await conferir(page, 2, /os antigos e os novos/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
