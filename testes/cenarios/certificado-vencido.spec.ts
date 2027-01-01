import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar, plantao } = preparar("certificado-vencido");

test.describe.configure({ mode: "default" }); // os dois testes usam as mesmas máquinas

test("o certificado do disco chega ao ar, a rotina se conserta e a raiz muda sem perder pagamento", async ({ page }) => {
  const erros = await subir(page, 2);
  await conferir(page, 0, /ainda apresenta o certificado vencido/);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "pagamento")).toContainText(/notAfter.*notAfter/s);
  await sugerido(page, 0, 1);
  await conferir(page, 0, /não envia o intermediário/);
  await sugerido(page, 0, 2);
  await conferir(page, 0, /voltou a pagar/);

  const renovar = () => page.getByRole("button", { name: "Rodar a renovação" }).click();
  await conferir(page, 1, /Ainda não existe/);
  await renovar(); // sem o script, a falha volta na próxima vez que o servidor ler o disco
  await page.waitForTimeout(1500);
  await sugerido(page, 1, 0);
  await page.waitForTimeout(1500);
  await conferir(page, 1, /não rodou depois dele/);
  await renovar();
  await conferir(page, 1, /do começo ao fim/);

  // trocar o servidor primeiro derruba a loja
  await conferir(page, 2, /ainda usa a autoridade antiga/);
  await sugerido(page, 2, 1);
  await conferir(page, 2, /não consegue pagar/);
  await sugerido(page, 2, 2);
  await conferir(page, 2, /falharam perto dela/);
  await digitar(page, "loja", "cat /raizes/antiga.pem >> /loja/confiaveis.pem");
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "Abrir terminal de pagamento" }).click();
  await digitar(page, "pagamento", "clear; renovar antiga");
  await expect(terminal(page, "pagamento")).toContainText("da autoridade antiga");
  await page.waitForTimeout(16_000); // deixa as falhas para trás
  await digitar(page, "pagamento", "clear; renovar nova");
  await expect(terminal(page, "pagamento")).toContainText("da autoridade nova");
  await conferir(page, 2, /ainda confia na raiz antiga/);
  await sugerido(page, 2, 2);
  await conferir(page, 2, /nenhum pagamento falhou/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});

plantao(async (page, verificar) => {
  await sugerido(page, 0, 1);
  await verificar(/O problema continua/); // falta o intermediário
  await sugerido(page, 0, 2);
});
