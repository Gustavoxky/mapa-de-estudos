import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar, plantao } = preparar("disco-cheio");

test.describe.configure({ mode: "default" }); // os dois testes usam as mesmas máquinas

test("o WAL enche o disco, o banco volta pela reserva e ganha um limite", async ({ page }) => {
  const erros = await subir(page, 2);
  await conferir(page, 0, /ainda funciona, com o disco em \d+%/);
  await sugerido(page, 0, 1);
  await expect(terminal(page, "banco")).toContainText("analitico");
  await page.getByRole("button", { name: "Pico de vendas loja" }).click();
  await conferir(page, 0, /não conseguiu criar o próximo arquivo/, 60_000);
  await conferir(page, 1, /está desligado/);
  await digitar(page, "banco", "ligar"); // sem espaço, não sobe
  await expect(terminal(page, "banco")).toContainText("database system is shut down");
  await sugerido(page, 1, 1);
  await sugerido(page, 1, 2);
  await conferir(page, 1, /se recuperou e responde/);
  await conferir(page, 2, /slot que ninguém lê/);
  await sugerido(page, 2, 0);
  await conferir(page, 2, /a loja ainda não grava/);
  await sugerido(page, 2, 1);
  await conferir(page, 2, /O pg_wal caiu para/);
  await conferir(page, 3, /nenhum limite está em vigor/);
  await sugerido(page, 3, 0);
  await conferir(page, 3, /perde o slot dele/);
  await sugerido(page, 3, 1);
  await apagar(page);
  expect(erros).toEqual([]);
});

plantao(async (page) => {
  await expect(page.getByLabel("Logs das máquinas")).toContainText("Não consigo gravar", { timeout: 90_000 });
  for (const [etapa, n] of [[1, 1], [1, 2], [2, 0], [2, 1]] as const) { await sugerido(page, etapa, n); await page.waitForTimeout(3000); }
});
