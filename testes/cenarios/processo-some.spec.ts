import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, plantao } = preparar("processo-some");

test.describe.configure({ mode: "default" }); // os dois testes usam as mesmas máquinas

test("o vazamento é achado e estancado, e publicar deixa de perder pedidos", async ({ page }) => {
  test.setTimeout(180_000);
  const erros = await subir(page, 2);
  const publicar = () => page.getByRole("button", { name: "Publicar de novo" }).click();
  await conferir(page, 0, /ainda não sumiu/);
  await conferir(page, 0, /Falta o retrato/, 70_000);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "recibos")).toContainText(/ 137/);
  await page.waitForTimeout(8000);
  await sugerido(page, 0, 1);
  await expect(terminal(page, "recibos")).toContainText("/app/recibos.py:6");
  await conferir(page, 0, /MB presos/);

  await sugerido(page, 1, 1);
  await conferir(page, 1, /segundos de vida/);
  await conferir(page, 1, /está estável/, 50_000);

  await conferir(page, 2, /Falta uma publicação/);
  await publicar();
  await conferir(page, 2, /A publicação perdeu \d+ pedidos/, 30_000);
  await sugerido(page, 2, 0);
  await page.waitForTimeout(1500);
  await publicar();
  await conferir(page, 2, /nenhum pedido se perdeu/, 30_000);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});

plantao(async (page) => {
  await sugerido(page, 1, 1);
});
