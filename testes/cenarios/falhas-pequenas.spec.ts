import { expect, test } from "@playwright/test";
import { preparar } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar } = preparar("falhas-pequenas");

test("os dois caminhos são percorridos, e duas correções bastam", async ({ page }) => {
  const erros = await subir(page, 2, true);
  await conferir(page, 0, /Ninguém entrou/);
  await sugerido(page, 0, 0);
  await sugerido(page, 0, 1);
  await conferir(page, 0, /Três falhas de gravidade baixa/);

  await conferir(page, 1, /sem passar por um convite/);
  await sugerido(page, 1, 0);
  await conferir(page, 1, /edição de perfil bastou/);

  await digitar(page, "pessoa", "clear; corrigir erro; corrigir perfil");
  await conferir(page, 2, /ainda virei gestor por aqui: copia/);
  await sugerido(page, 2, 0);
  await conferir(page, 2, /Duas bastam/);
  await digitar(page, "pessoa", "desfazer erro");
  await conferir(page, 2, /Com convite e perfil/);
  await expect(page.getByText(/^Cenário concluído sem ajuda, em .*volta para a revisão em 21 dias/)).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  await page.goto("/cenarios");
  await expect(page.getByRole("link", { name: /A soma das falhas pequenas.*concluído sem ajuda em/ })).toBeVisible();
  await page.goto("/cenarios/historico");
  await page.getByText("A soma das falhas pequenas").click();
  await expect(page.getByText(/concluído sem ajuda em/)).toBeVisible();
  expect(erros).toEqual([]);
});
