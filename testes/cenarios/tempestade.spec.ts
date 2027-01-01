import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar, plantao } = preparar("tempestade");

test.describe.configure({ mode: "default" }); // os dois testes usam as mesmas máquinas

test("o engasgo vira parada permanente, e os ajustes fazem a loja resistir ao próximo", async ({ page }) => {
  const erros = await subir(page, 2);
  const engasgar = () => page.getByRole("button", { name: "Engasgar pagamento" }).click();
  await conferir(page, 0, /ainda não engasgou/);
  await engasgar();
  await conferir(page, 0, /a loja continua fora/, 40_000);
  await conferir(page, 1, /quem já desistiu/);
  await page.getByRole("button", { name: "Reiniciar pagamento" }).click();
  await conferir(page, 1, /^\d+% dos pedidos dão certo\.$/, 30_000);
  await conferir(page, 2, /ajustou ou reiniciou algo/);
  await sugerido(page, 1, 1);
  await expect(terminal(page, "loja")).toContainText(/tentativas +0/);
  await conferir(page, 2, /toda falha passageira vira erro/);
  await digitar(page, "loja", "ajustar tentativas 2; ajustar orcamento 10; ajustar espera_ms 200");
  await sugerido(page, 2, 1);
  await expect(terminal(page, "pagamento")).toContainText(/fila_maxima +10/);
  await page.waitForTimeout(2000); // os programas releem os ajustes a cada segundo
  await engasgar();
  await conferir(page, 2, /se recuperou sozinha/, 50_000);
  await apagar(page);
  expect(erros).toEqual([]);
});

plantao(async (page, verificar) => {
  await page.waitForTimeout(12_000); // a lentidão acaba, e a loja não volta
  await page.getByRole("button", { name: "Reiniciar pagamento" }).click();
  await page.waitForTimeout(8000);
  await verificar(/não aguentou o mesmo problema de novo/); // reiniciar não evita a próxima
  await sugerido(page, 2, 0);
  await sugerido(page, 2, 1);
  await verificar(/O problema continua/); // a fila antiga ainda está na frente
  await page.getByRole("button", { name: "Reiniciar pagamento" }).click();
  await page.waitForTimeout(8000);
});
