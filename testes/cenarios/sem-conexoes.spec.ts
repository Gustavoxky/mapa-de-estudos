import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, plantao } = preparar("sem-conexoes");

test.describe.configure({ mode: "default" }); // os dois testes usam as mesmas máquinas

test("o vazamento é contido, e a loja tem lugar mesmo com o banco lotado por outro", async ({ page }) => {
  const erros = await subir(page, 2);
  await conferir(page, 0, /não está gravando.*relatorio tem \d+ sessões/, 40_000);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "banco")).toContainText("idle in transaction");
  await sugerido(page, 0, 1);
  await conferir(page, 0, /voltou a gravar/);
  await conferir(page, 1, /quantas conexões quiser/);
  await sugerido(page, 1, 0);
  await conferir(page, 1, /só dentro do espaço dele/, 30_000);

  await conferir(page, 2, /ainda não estreou/);
  await page.getByRole("button", { name: "Estrear o painel novo" }).click();
  await conferir(page, 2, /Nenhuma conexão está reservada/);
  await sugerido(page, 2, 0);
  await expect(terminal(page, "banco")).toContainText("GRANT ROLE");
  await page.getByRole("button", { name: "Reiniciar banco" }).click();
  await conferir(page, 2, /a loja continua gravando/, 40_000);
  await page.waitForTimeout(5000);
  await conferir(page, 2, /a loja continua gravando/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});

plantao(async (page, verificar) => {
  await page.waitForTimeout(25_000); // o vazamento ocupa tudo
  await sugerido(page, 0, 1);
  await verificar(/o problema voltou/); // só derrubar as sessões não dura
  await sugerido(page, 1, 0);
});
