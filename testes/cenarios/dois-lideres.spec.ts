import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar } = preparar("dois-lideres");

test("o depósito recusa o líder que dormiu, e a troca fica curta sem trocas à toa", async ({ page }) => {
  test.setTimeout(180_000); // três congelamentos
  const erros = await subir(page, 3);
  const congelar = () => page.getByRole("button", { name: "Congelar o líder" }).click();
  await page.waitForTimeout(2000);
  await conferir(page, 0, /Use o botão/);
  await congelar();
  await conferir(page, 0, /houve dois líderes/, 40_000);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "deposito")).toContainText(/ 1 2 1 agendador/);

  await sugerido(page, 1, 0);
  await conferir(page, 1, /Falta um congelamento/);
  await page.waitForTimeout(2000);
  await congelar();
  await conferir(page, 1, /foi recusado\. O atual nem percebeu/, 40_000);

  await conferir(page, 2, /ainda são as originais/);
  await digitar(page, "deposito", "ajustar validade 3");
  await conferir(page, 2, /perdendo o posto/, 40_000);
  await sugerido(page, 2, 0);
  await page.waitForTimeout(8000);
  await congelar();
  await conferir(page, 2, /ninguém perdeu o posto à toa/, 40_000);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
