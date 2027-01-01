import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar } = preparar("busca-silenciosa");

test("o dia da queda sai do registro, o índice é refeito e o modelo pior é barrado", async ({ page }) => {
  const erros = await subir(page, 1);
  await conferir(page, 0, /ainda não registrou/);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "busca")).toContainText("modelo de vetores");
  const dia = Number(/dia (\d+): modelo de vetores/.exec((await terminal(page, "busca").locator(".xterm-rows > div").allInnerTexts()).join("\n").replaceAll("\u00a0", " "))![1]);
  await digitar(page, "busca", `relatar ${dia + 2}`);
  await conferir(page, 0, /não mudou de comportamento/);
  await digitar(page, "busca", `relatar ${dia}`);
  await conferir(page, 0, /a latência nem se mexeu/);

  await conferir(page, 1, /As perguntas usam o modelo v2, e o índice, o v1/);
  await sugerido(page, 1, 0);
  await sugerido(page, 1, 1);
  await conferir(page, 1, /usam o v2/, 30_000);

  await conferir(page, 2, /mais rápido e pior, e ela aprovaria/);
  await page.getByRole("button", { name: "Propor o modelo v3" }).click();
  await conferir(page, 1, /^O documento certo aparece em \d+%/);
  await digitar(page, "busca", "clear; modelo v2; usar novo");
  await sugerido(page, 2, 0);
  await conferir(page, 2, /Falta provar/);
  await page.getByRole("button", { name: "Propor o modelo v3" }).click();
  await conferir(page, 2, /O v3 foi recusado/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
