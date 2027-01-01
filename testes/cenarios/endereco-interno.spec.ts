import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar, abrir } = preparar("endereco-interno");

test("a credencial sai pela loja, e cada salto passa a ser conferido", async ({ page }) => {
  const erros = await subir(page, 4);
  await conferir(page, 0, /ainda não registrou/);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "pessoa")).toContainText("Sem resposta"); // daqui o serviço interno não existe
  await conferir(page, 0, /A credencial é essa/);

  await conferir(page, 1, /ainda leva a outra máquina/);
  await sugerido(page, 1, 0);
  await conferir(page, 1, /Nenhum endereço direto/);

  await abrir(page, "pessoa");
  await digitar(page, "pessoa", "clear");
  await sugerido(page, 2, 0);
  await expect(terminal(page, "pessoa")).toContainText(/[0-9a-f]{12}/);
  await conferir(page, 2, /ainda sai do site de fotos/);
  await sugerido(page, 2, 1);
  await conferir(page, 2, /Cada salto é conferido/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
