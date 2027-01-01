import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido } = preparar("endereco-antigo");

test("a loja que reaproveita a conexão é solta, e a próxima troca leva segundos", async ({ page }) => {
  test.setTimeout(240_000); // espera duas vezes o TTL de 40 segundos
  const erros = await subir(page, 5);
  await conferir(page, 0, /ainda aponta para o servidor antigo/);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "dns")).toContainText("TTL 40");
  await conferir(page, 0, /A loja2 continua no antigo/, 60_000);
  await conferir(page, 1, /A loja2 ainda foi atendida pelo servidor antigo/);
  await sugerido(page, 1, 0);
  await conferir(page, 1, /Ninguém usa mais o servidor antigo/, 40_000);

  await conferir(page, 2, /O servidor novo está ligado/);
  await sugerido(page, 2, 0);
  await page.waitForTimeout(42_000);
  await page.getByRole("button", { name: "Derrubar novo" }).click();
  await conferir(page, 2, /ainda aponta para ele/);
  await sugerido(page, 2, 1);
  await conferir(page, 2, /mudaram em até 8 segundos/, 30_000);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
