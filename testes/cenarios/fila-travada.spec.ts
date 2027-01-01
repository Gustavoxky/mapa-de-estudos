import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar, plantao } = preparar("fila-travada");

test.describe.configure({ mode: "default" }); // os dois testes usam as mesmas máquinas

test("a fila anda sem perder mensagens, e o reprocessamento não traz preços antigos", async ({ page }) => {
  const erros = await subir(page, 2);
  await conferir(page, 0, /A partição 2 está parada/, 40_000);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "loja")).toContainText("atraso");
  await digitar(page, "loja", "clear; ajustar ao_falhar pular");
  await conferir(page, 0, /foi descartada|foram descartadas/);
  await sugerido(page, 0, 1);
  await digitar(page, "loja", "voltar 2 0");
  await conferir(page, 0, /estão guardadas/, 30_000);

  await sugerido(page, 1, 0);
  await sugerido(page, 1, 1);
  await conferir(page, 1, /Os dois formatos funcionam/, 30_000);

  await conferir(page, 2, /ainda não foram reprocessadas/);
  await sugerido(page, 2, 1);
  await conferir(page, 2, /voltar para um preço antigo/);
  await sugerido(page, 2, 0);
  await page.waitForTimeout(1500);
  await sugerido(page, 2, 1);
  await conferir(page, 2, /nenhum preço voltou no tempo/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});

plantao(async (page) => {
  await sugerido(page, 0, 1);
});
