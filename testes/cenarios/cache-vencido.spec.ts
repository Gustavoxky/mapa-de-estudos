import { expect, test } from "@playwright/test";
import { preparar } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar, plantao } = preparar("cache-vencido");

test.describe.configure({ mode: "default" }); // os dois testes usam as mesmas máquinas

test("o cache volta a encher depois da virada, e depois ela passa sem erro", async ({ page }) => {
  test.setTimeout(240_000); // cada conferência espera viradas de 20 segundos
  const erros = await subir(page, 2);
  await conferir(page, 0, /cache ainda está cheio/);
  await conferir(page, 0, /respostas que ninguém espera mais/, 50_000);
  await conferir(page, 1, /ajustes originais/);
  await sugerido(page, 1, 0);
  await page.getByRole("button", { name: "Reiniciar banco" }).click();
  await conferir(page, 1, /já está cheio de novo/, 60_000);
  await conferir(page, 2, /ainda deram erro/, 50_000);
  await digitar(page, "loja", "ajustar espalhar 10"); // um dos dois caminhos
  await conferir(page, 2, /nenhum erro/, 70_000);
  await sugerido(page, 2, 0); // o outro
  await digitar(page, "loja", "ajustar espalhar 0");
  await page.waitForTimeout(1500);
  await conferir(page, 2, /Espere uma virada inteira/);
  await conferir(page, 2, /nenhum erro/, 70_000);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});

plantao(async (page) => {
  await sugerido(page, 1, 0);
});
