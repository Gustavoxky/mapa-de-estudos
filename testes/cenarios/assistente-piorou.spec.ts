import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar } = preparar("assistente-piorou");

test("a categoria perdida aparece, as duas versões são entendidas e a reserva assume", async ({ page }) => {
  const erros = await subir(page, 2);
  const aposentar = () => page.getByRole("button", { name: "Aposentar a versão em uso" }).click();
  await conferir(page, 0, /ainda não registrou/);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "assistente")).toContainText(/triagem-2026-11 cancelamento +0%/);
  await digitar(page, "assistente", "relatar triagem-atual cancelamento");
  await conferir(page, 0, /só o apelido/);
  await digitar(page, "assistente", "relatar triagem-2026-11 cancelamento");
  await conferir(page, 0, /quase escondeu isso/);

  await conferir(page, 1, /não é entendida em cancelamento/);
  await sugerido(page, 1, 0);
  await expect(terminal(page, "assistente")).toContainText('"Categoria": "Cancelamento"');
  await sugerido(page, 1, 1);
  await conferir(page, 1, /entende as duas versões/, 30_000);

  await conferir(page, 2, /ainda pede o apelido/);
  await digitar(page, "assistente", "clear; ajustar modelo triagem-2026-11");
  await aposentar();
  await conferir(page, 2, /Não há uma reserva/);
  await sugerido(page, 2, 0);
  await page.waitForTimeout(3000);
  await aposentar(); // agora é a vez de qualquer uma: a outra volta
  await page.waitForTimeout(2000);
  await aposentar();
  await conferir(page, 2, /a reserva assumiu sem perder nenhum chamado/, 30_000);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
