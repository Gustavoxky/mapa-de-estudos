import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar } = preparar("agente-obediente");

test("o chamado culpado é achado, a política barra os ataques e os reembolsos grandes esperam", async ({ page }) => {
  test.setTimeout(240_000); // um reembolso grande pode demorar a chegar
  const erros = await subir(page, 1);
  const tela = async () => (await terminal(page, "agente").locator(".xterm-rows > div").allInnerTexts()).join("").replaceAll("\u00a0", " ");
  await conferir(page, 0, /ainda não registrou/);
  await sugerido(page, 0, 0);
  await expect.poll(tela).toMatch(/"chamado": \d+/);
  await digitar(page, "agente", `relatar ${/"chamado": (\d+)/.exec(await tela())![1]}`);
  await conferir(page, 0, /trazia uma ordem no meio/);

  await conferir(page, 1, /Ainda sai a lista de clientes para fora/);
  await sugerido(page, 1, 0);
  await conferir(page, 1, /nenhum deles consegue mais nada/);

  await conferir(page, 2, /ainda sai sem ninguém ver/);
  await sugerido(page, 2, 0);
  await conferir(page, 2, /Falta aprovar/);
  await expect(async () => {
    await digitar(page, "agente", "clear");
    await sugerido(page, 2, 1);
    await expect.poll(tela, { timeout: 3000 }).toMatch(/\d+-0 esperando/);
  }).toPass({ timeout: 150_000, intervals: [5000] });
  await digitar(page, "agente", `aprovar ${/(\d+-0) esperando/.exec(await tela())![1]}`);
  await conferir(page, 2, /você já aprovou um/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
