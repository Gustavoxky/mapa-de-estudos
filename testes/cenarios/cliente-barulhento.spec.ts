import { expect, test } from "@playwright/test";
import { docker, preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar, maquina } = preparar("cliente-barulhento");

test("quem ocupa é achado, a fila fica justa e só quem exagera é recusado", async ({ page }) => {
  const erros = await subir(page, 1);
  const { pesado, falante } = JSON.parse(docker("exec", maquina("servico"), "cat", "/dados/papeis")) as { pesado: string; falante: string };
  await conferir(page, 0, /ainda não registrou/);
  await page.waitForTimeout(8000);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "servico")).toContainText(new RegExp(`${pesado} +\\d+ +\\d+ +\\d+ ms +\\d{2}`));
  // o cabeçalho ainda aparece: a tabela inteira cabe na tela, sem quebrar linhas
  await expect(terminal(page, "servico")).toContainText(/empresa +feitas/);
  await digitar(page, "servico", `relatar ${falante}`);
  await conferir(page, 0, /todas curtas/);
  await digitar(page, "servico", `relatar ${pesado}`);
  await conferir(page, 0, /ocupa quase todo/);

  await conferir(page, 1, /esperou atrás/);
  await sugerido(page, 1, 0);
  await conferir(page, 1, /agora começam a ser atendidas/, 40_000);

  await conferir(page, 2, /ainda consegue pôr mais/);
  await sugerido(page, 2, 0);
  await conferir(page, 2, /Só a empresa que exagera/, 40_000);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
