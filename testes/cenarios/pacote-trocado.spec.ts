import { expect, test } from "@playwright/test";
import { docker, preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar, maquina } = preparar("pacote-trocado");

test("o pacote é achado, o conteúdo trocado é recusado e não sobra segredo para roubar", async ({ page }) => {
  const erros = await subir(page, 3, true);
  const trocar = () => page.getByRole("button", { name: "Trocar os pacotes já publicados" }).click();
  const [pacote, versao] = JSON.parse(docker("exec", maquina("montagem"), "cat", "/dados/ruim")) as [string, string], anterior = versao.replace(/\d+$/, "2");
  await page.getByRole("button", { name: "Mostrar tudo e sair do modo" }).click();
  await expect(page.locator(".passos details")).toHaveCount(6);
  await conferir(page, 0, /ainda não registrou/);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "montagem")).toContainText("atacante/receber");
  await digitar(page, "montagem", `relatar ${pacote} ${anterior}`);
  await conferir(page, 0, /é limpa/);
  await digitar(page, "montagem", `relatar ${pacote} ${versao}`);
  await conferir(page, 0, /manda os segredos para fora/);

  await conferir(page, 1, /Ainda sem versão definida/);
  await sugerido(page, 1, 0);
  await conferir(page, 1, /justamente a versão adulterada/);
  await digitar(page, "montagem", `clear; travar ${pacote}==${anterior}`);
  await conferir(page, 1, /Falta provar/, 30_000);
  await trocar();
  await conferir(page, 1, /recusado antes de rodar/, 30_000);

  await conferir(page, 2, /ainda enxerga/);
  await sugerido(page, 2, 0);
  await conferir(page, 2, /não enxerga nenhum segredo/, 45_000); // a montagem volta quando a troca acaba
  await expect(page.getByText("Cenário concluído. Ele já conta")).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
