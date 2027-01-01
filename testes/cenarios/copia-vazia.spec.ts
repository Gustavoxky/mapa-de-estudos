import { expect, test } from "@playwright/test";
import { docker, preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar, maquina } = preparar("copia-vazia");

test("a última cópia boa é achada, o programa para de mentir e a prova recusa as ruins", async ({ page }) => {
  const erros = await subir(page, 1);
  await conferir(page, 0, /ainda não registrou/);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "banco")).toContainText(/dia-14\.sql\.gz 20 bytes, completa: 0/);
  const boa = Number(docker("exec", maquina("banco"), "cat", "/dados/boa"));
  await expect(terminal(page, "banco")).toContainText(new RegExp(`dia-${String(boa).padStart(2, "0")}\\.sql\\.gz \\d+ bytes, completa: 1`));
  await digitar(page, "banco", `relatar ${boa + 1}`);
  await conferir(page, 0, /não restaura inteira/);
  await digitar(page, "banco", `relatar ${boa}`);
  await conferir(page, 0, /última que restaura inteira/);

  await conferir(page, 1, /terminou sem erro, e a cópia não restaura/);
  await sugerido(page, 1, 0);
  await conferir(page, 1, /terminou como se/);
  await sugerido(page, 1, 1);
  await conferir(page, 1, /não se disfarça mais/);

  await conferir(page, 2, /Ainda não existe/);
  await digitar(page, "banco", "clear; echo 'zcat \"$1\" > /dev/null' > /dados/provar.sh");
  await conferir(page, 2, /aprovou uma cópia ruim/);
  await sugerido(page, 2, 0);
  await conferir(page, 2, /recusa as quatro ruins/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});
