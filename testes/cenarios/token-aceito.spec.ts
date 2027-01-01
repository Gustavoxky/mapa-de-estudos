import { expect, test } from "@playwright/test";
import { preparar } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar } = preparar("token-aceito");

test("o token feito à mão entra, e depois só vale o verdadeiro e no lugar certo", async ({ page }) => {
  const erros = await subir(page, 2, true);
  const primeira = page.locator(".passos > li").first();
  await expect(page.getByText("nenhuma ajuda pedida")).toBeVisible();
  await expect(page.locator(".passos details")).toHaveCount(0);
  await expect(page.getByText("Um token não é secreto")).toHaveCount(0);
  await primeira.getByRole("button", { name: "Pedir uma pista (1 de 3)" }).click();
  await expect(primeira.getByText("Um token não é secreto")).toBeVisible();
  await primeira.getByRole("button", { name: "Ver os comandos" }).click();
  await expect(primeira.locator("pre")).toHaveCount(2);
  await page.reload(); // o que foi pedido continua pedido
  await expect(page.getByText("2 ajudas pedidas")).toBeVisible();
  await expect(primeira.getByRole("button", { name: "Pedir uma pista (2 de 3)" })).toBeVisible();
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
  await expect(page.getByText(/^Cenário concluído com 2 ajudas, em/)).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
