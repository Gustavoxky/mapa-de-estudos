import { expect, test } from "@playwright/test";
import { docker, preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar, maquina } = preparar("lentidao-sem-dono");

test("o caminho lento é achado, o rastro fica completo e uma ida basta", async ({ page }) => {
  const erros = await subir(page, 4);
  const { ruim } = JSON.parse(docker("exec", maquina("loja"), "cat", "/dados/mapa")) as { ruim: string };
  await conferir(page, 0, /ainda não registrou/);
  await page.waitForTimeout(8000);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "loja")).toContainText(/frete +[45]\d\d/);
  await digitar(page, "loja", `relatar tabela ${ruim}`);
  await conferir(page, 0, /não é gasto em tabela/);
  await digitar(page, "loja", `relatar frete ${ruim}`);
  await conferir(page, 0, /gastam quase todo o tempo em frete/);

  await conferir(page, 1, /não levam o rastro/);
  await sugerido(page, 1, 0);
  await conferir(page, 1, /aparece no rastro/, 30_000);
  await page.waitForTimeout(6000);
  await sugerido(page, 1, 1);
  await expect(terminal(page, "loja")).toContainText("mais 36 de tabela");

  await conferir(page, 2, /vezes à tabela/);
  await sugerido(page, 2, 0);
  await conferir(page, 2, /como as outras/, 45_000);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
