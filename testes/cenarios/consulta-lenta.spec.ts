import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, plantao } = preparar("consulta-lenta");

test.describe.configure({ mode: "default" }); // os dois testes usam as mesmas máquinas

test("o índice inválido e as estatísticas velhas são achados pelo plano e corrigidos", async ({ page }) => {
  const erros = await subir(page, 2);
  await conferir(page, 0, /não usa nenhum índice por cliente/);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "banco")).toContainText("media_ms");
  await sugerido(page, 0, 1);
  await expect(terminal(page, "banco")).toContainText("INVALID");
  await sugerido(page, 0, 2);
  await conferir(page, 0, /A lista abre em até/, 30_000);

  await conferir(page, 1, /ainda não chegaram/);
  await page.getByRole("button", { name: "Importar os pedidos de hoje" }).click();
  await conferir(page, 1, /O painel leva até/, 30_000);
  await sugerido(page, 1, 0);
  await expect(terminal(page, "banco")).toContainText("loops=6000", { timeout: 20_000 }) /* uma volta por pedido: o laço que parecia barato */;
  await sugerido(page, 1, 1);
  await conferir(page, 1, /o painel abre em até/, 30_000);

  await conferir(page, 2, /só atualiza as estatísticas depois de/);
  await sugerido(page, 2, 0);
  await conferir(page, 2, /já basta/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});

plantao(async (page) => {
  await sugerido(page, 0, 2);
});
