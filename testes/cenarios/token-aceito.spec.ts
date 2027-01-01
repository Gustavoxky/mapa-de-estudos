import { expect, test } from "@playwright/test";
import { preparar } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar } = preparar("token-aceito");

test("o token feito à mão entra, e depois só vale o verdadeiro e no lugar certo", async ({ page }) => {
  const erros = await subir(page, 2);
  await conferir(page, 0, /Ninguém entrou/);
  await sugerido(page, 2, 0); // o token do jogo é verdadeiro, e não prova a falha
  await conferir(page, 0, /assinado pelo provedor/);
  await digitar(page, "pessoa", "clear");
  await sugerido(page, 0, 0);
  await sugerido(page, 0, 1);
  await conferir(page, 0, /nunca assinou/);

  await conferir(page, 1, /Ainda é aceito um token com alg/);
  await sugerido(page, 1, 0);
  await conferir(page, 1, /Só passa o que o provedor assinou/);

  await conferir(page, 2, /token vencido/);
  await sugerido(page, 2, 1);
  await conferir(page, 2, /dentro do prazo/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
