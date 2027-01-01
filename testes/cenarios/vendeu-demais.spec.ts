import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido } = preparar("vendeu-demais");

test("a promoção para de vender a mais, e os kits saem sem deadlock", async ({ page }) => {
  const erros = await subir(page, 2);
  const abrir = (nome: string) => page.getByRole("button", { name: `${nome} loja`, exact: true }).click();
  await conferir(page, 0, /Ainda não houve/);
  await abrir("Abrir a promoção");
  await conferir(page, 0, /vendeu \d{3} teclados e tinha 100/);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "banco")).toContainText("vendidas");
  await conferir(page, 1, /só havia 100/);
  await sugerido(page, 1, 0);
  await expect(terminal(page, "banco")).toContainText("CREATE FUNCTION");
  await abrir("Abrir a promoção");
  await conferir(page, 1, /exatamente 100 foram vendidos/);

  await abrir("Abrir a promoção de kits");
  await conferir(page, 2, /teve \d+ deadlocks/, 60_000);
  await sugerido(page, 2, 1);
  await page.waitForTimeout(1500);
  await abrir("Abrir a promoção de kits");
  await conferir(page, 2, /sem nenhum deadlock/, 30_000);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
