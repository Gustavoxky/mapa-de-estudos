import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar } = preparar("cobranca-dupla");

test("trocar a ordem só troca o erro; a chave por pedido resolve, e as contas fecham", async ({ page }) => {
  test.setTimeout(240_000); // três quedas, cada uma com a espera da fila
  const erros = await subir(page, 2);
  const derrubar = async () => {
    await page.getByRole("button", { name: "Derrubar no pior momento" }).click();
    await page.getByRole("button", { name: "Religar" }).click({ timeout: 20_000 });
    await expect(page.locator('.maquinas li[data-estado="ligada"]')).toHaveCount(2, { timeout: 20_000 });
    if (!await terminal(page, "trabalhador").count()) return;
    // a queda encerra a sessão, e Enter abre outra
    await terminal(page, "trabalhador").scrollIntoViewIfNeeded();
    await expect(async () => {
      await terminal(page, "trabalhador").locator("textarea").press("Enter");
      await expect(terminal(page, "trabalhador")).toContainText(/Enter abre outra\.\s*(trabalhador\$\s*)+$/, { timeout: 2000 });
    }).toPass({ timeout: 15_000 });
  };
  await conferir(page, 0, /ainda não caiu/);
  await derrubar();
  await conferir(page, 0, /mais de uma vez/, 30_000);
  await conferir(page, 1, /ajustes originais/);

  await sugerido(page, 1, 0);
  await digitar(page, "trabalhador", "clear; ajustar confirmar antes");
  await expect(terminal(page, "trabalhador")).toContainText(/confirmar +antes/);
  await conferir(page, 1, /Falta uma queda/);
  await page.waitForTimeout(11_000);
  await derrubar();
  await conferir(page, 1, /Ninguém foi cobrado em dobro, mas .* sem cobrança/, 45_000);

  await sugerido(page, 1, 0);
  await digitar(page, "trabalhador", "clear; ajustar confirmar depois");
  await expect(terminal(page, "trabalhador")).toContainText(/confirmar +depois/);
  await sugerido(page, 1, 1);
  await expect(terminal(page, "trabalhador")).toContainText(/chave +pedido/);
  await page.waitForTimeout(11_000);
  await derrubar();
  await conferir(page, 1, /uma única vez/, 45_000);

  await conferir(page, 2, /mais de uma cobrança valendo/);
  await sugerido(page, 2, 0);
  await conferir(page, 2, /sem nenhuma cobrança valendo/);
  const faltam = (await page.locator(".passos > li").nth(2).locator(".veredito").innerText()).split(":")[1]!.replace(/[^\d ]/g, "");
  await digitar(page, "trabalhador", `cobrar ${faltam}`);
  await conferir(page, 2, /exatamente uma cobrança valendo/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
