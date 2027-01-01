import { expect, test } from "@playwright/test";
import { preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, digitar, plantao } = preparar("pedido-alheio");

test.describe.configure({ mode: "default" }); // os dois testes usam as mesmas máquinas

test("a falha é comprovada, fechada nas duas rotas e medida pelos registros", async ({ page }) => {
  const erros = await subir(page, 2);
  await conferir(page, 0, /ainda não abriu/);
  await sugerido(page, 0, 0);
  await sugerido(page, 0, 1);
  await conferir(page, 0, /A falha está comprovada/);

  await conferir(page, 1, /ainda consegue abrir o pedido de outro/);
  await digitar(page, "cliente", "clear");
  await sugerido(page, 1, 0);
  await expect(terminal(page, "cliente")).toContainText('"cliente": "9"');
  await sugerido(page, 1, 1);
  await conferir(page, 1, /o atendimento continua trabalhando/);

  await conferir(page, 2, /ainda não registrou/);
  await sugerido(page, 2, 0);
  await digitar(page, "loja", "clear");
  await sugerido(page, 2, 1);
  const linhas = async () => [...(await terminal(page, "loja").locator(".xterm-rows > div").allInnerTexts()).join("\n").matchAll(/^(\d+) (\d+)\s*$/gm)].filter(([, conta]) => conta !== "7");
  await expect.poll(async () => (await linhas()).length).toBe(1);
  const [, conta, pedidos] = (await linhas())[0]!;
  await digitar(page, "loja", `relatar ${conta} ${Number(pedidos) + 40}`);
  await conferir(page, 2, /A conta é essa, mas/);
  await digitar(page, "loja", `relatar ${conta} ${pedidos}`);
  await conferir(page, 2, /o comunicado precisa trazer/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});

plantao(async (page) => {
  await sugerido(page, 1, 1);
});
