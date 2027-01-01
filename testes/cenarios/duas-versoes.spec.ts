import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar } = preparar("duas-versoes");

test("voltar o código não basta, e a mudança em passos termina sem erros", async ({ page }) => {
  const erros = await subir(page, 2);
  await conferir(page, 0, /ainda não gravou/);
  await page.getByRole("button", { name: "Publicar a v2" }).click();
  await conferir(page, 0, /que não lê/);
  await page.waitForTimeout(3000);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "loja2")).toContainText("total_centavos");
  await conferir(page, 0, /usa a v1, que não lê os \d+ pedidos gravados em centavos/);
  await sugerido(page, 0, 1);
  await conferir(page, 0, /Código e dados voltaram/);

  await conferir(page, 1, /ainda não grava em centavos/);
  await page.waitForTimeout(6000);
  await sugerido(page, 1, 0);
  await page.waitForTimeout(6000); // sem erros por perto
  await sugerido(page, 1, 1);
  await conferir(page, 1, /nenhum cliente viu erro/, 30_000);

  // tirar o código antigo antes dos dados antigos falha
  await conferir(page, 2, /pedidos com o campo antigo/);
  await sugerido(page, 2, 1);
  await page.waitForTimeout(3000);
  await sugerido(page, 2, 0);
  await conferir(page, 2, /perto da última publicação/);
  await digitar(page, "loja1", "clear; publicar loja1 v2b; publicar loja2 v2b");
  await page.waitForTimeout(8000);
  await sugerido(page, 2, 1);
  await conferir(page, 2, /ninguém percebeu a mudança/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
