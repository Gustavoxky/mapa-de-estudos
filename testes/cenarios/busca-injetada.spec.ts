import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar, abrir } = preparar("busca-injetada");

test("a falha é provada com o mínimo, e os dois buracos são fechados", async ({ page }) => {
  const erros = await subir(page, 2);
  await conferir(page, 0, /ainda não mostrou/);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "pessoa")).toContainText("Lançamento");
  await conferir(page, 0, /provada com o mínimo/);

  await conferir(page, 1, /ainda traz o que não devia/);
  await sugerido(page, 1, 0);
  await conferir(page, 1, /agora é só dado/);

  await abrir(page, "pessoa");
  await digitar(page, "pessoa", "clear");
  await sugerido(page, 2, 0);
  await expect(terminal(page, "pessoa")).toContainText(/f [A-Z]/, { timeout: 40_000 }); // são 16 pedidos em sequência
  await conferir(page, 2, /muda conforme a senha/);
  await sugerido(page, 2, 1);
  await conferir(page, 2, /Só as ordens da sua lista/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
