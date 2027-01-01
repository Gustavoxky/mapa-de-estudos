import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar } = preparar("custo-disparou");

test("quem gasta é achado pelo custo, a entrada é aproveitada e a tarefa presa para", async ({ page }) => {
  const erros = await subir(page, 1);
  await conferir(page, 0, /ainda não registrou/);
  await sugerido(page, 0, 0);
  const clientes = async () => [...(await terminal(page, "assistente").locator(".xterm-rows > div").allInnerTexts()).join("\n").replaceAll("\u00a0", " ").matchAll(/^(c\d\d) +US\$ +([\d.]+) +(\d+) chamadas/gm)];
  await expect.poll(async () => (await clientes()).length).toBe(5);
  const lista = await clientes(), falante = lista.toSorted((a, b) => Number(b[3]) - Number(a[3]))[0]![1]!;
  expect(falante).not.toBe(lista[0]![1]);
  await digitar(page, "assistente", `relatar ${falante}`);
  await conferir(page, 0, /Some o custo, e não as chamadas/);
  await digitar(page, "assistente", `relatar ${lista[0]![1]}`);
  await conferir(page, 0, /custou mais que todos/);

  await conferir(page, 1, /Alguma coisa muda cedo demais/, 30_000);
  await sugerido(page, 1, 0);
  await conferir(page, 1, /agora custa um décimo/, 40_000);

  await conferir(page, 2, /ainda continua/);
  await sugerido(page, 2, 0);
  await conferir(page, 2, /ninguém mais é atingido/, 40_000);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
