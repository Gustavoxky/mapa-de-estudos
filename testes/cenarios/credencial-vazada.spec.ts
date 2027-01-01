import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar, plantao } = preparar("credencial-vazada");

test.describe.configure({ mode: "default" }); // os dois testes usam as mesmas máquinas

test("o invasor volta por outro endereço e pela porta dos fundos, até não haver mais por onde", async ({ page }) => {
  const erros = await subir(page, 2);
  await page.waitForTimeout(5000); // a sessão dele já dura mais que as da loja
  await conferir(page, 0, /ainda lê a tabela de clientes/);
  for (const n of [0, 1, 2]) await sugerido(page, 0, n);
  await conferir(page, 0, /O endereço está bloqueado/);

  await conferir(page, 1, /ainda funciona/);
  await page.waitForTimeout(22_000); // o segundo endereço entra com a mesma senha
  await sugerido(page, 1, 0);
  await sugerido(page, 1, 1);
  await conferir(page, 1, /sessão que já estava aberta/);
  await sugerido(page, 1, 2);
  await conferir(page, 1, /a loja usa a nova\. Mas alguém acaba de ler os clientes com o papel manutencao/);

  // remover só o papel não adianta: o próximo pedido o recria
  await digitar(page, "banco", "clear; psql -c \"SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE usename = 'manutencao'\" -c 'DROP ROLE manutencao'");
  await expect(terminal(page, "banco")).toContainText("DROP ROLE");
  await page.waitForTimeout(1500);
  await conferir(page, 2, /manutencao.*ele voltou/);
  await sugerido(page, 2, 0);
  await sugerido(page, 2, 2);
  await conferir(page, 2, /não consegue mais/);

  await conferir(page, 3, /é superusuário/);
  await sugerido(page, 3, 0);
  await conferir(page, 3, /só faz o que a loja precisa.*leu a tabela de clientes inteira [\d.]+ vezes/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});

plantao(async (page) => {
  for (const [etapa, n] of [[1, 0], [1, 1], [1, 2], [2, 2]] as const) { await sugerido(page, etapa, n); await page.waitForTimeout(1500); }
});
