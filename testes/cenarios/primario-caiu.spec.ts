import { expect, test } from "@playwright/test";
import { docker, preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, digitar, maquina, sugerido, plantao } = preparar("primario-caiu");

test.describe.configure({ mode: "default" }); // os dois testes usam as mesmas máquinas

test("o primário cai, a réplica assume e o antigo volta como réplica", async ({ page }) => {
  const erros = await subir(page, 3);
  await expect(page.getByLabel("Logs das máquinas")).toContainText("Gravando em: primario");

  await conferir(page, 1, /continua ligada/);
  await conferir(page, 0, /recebe o WAL/);

  // R11: terminal de verdade, com programa interativo, acento e Ctrl+C
  await page.getByRole("button", { name: "Abrir terminal de replica" }).click();
  const t = terminal(page, "replica");
  await expect(t).toContainText("replica$");
  await digitar(page, "replica", "echo ação-$((40+2)); tty");
  await expect(t).toContainText("ação-42");
  await expect(t).toContainText("/dev/pts/");
  await digitar(page, "replica", "echo dormindo-$((40+2)); sleep 600");
  await expect(t).toContainText("dormindo-42"); // só então há o que interromper
  await page.keyboard.press("Control+c");
  await expect(t).toContainText("^C");
  await digitar(page, "replica", "psql");
  await expect(t).toContainText("loja=#");

  await page.getByRole("button", { name: "Derrubar primario" }).click();
  await expect(page.locator(".maquinas li").first()).toHaveAttribute("data-estado", "desligada");
  await conferir(page, 1, /desligada, sem parada limpa/);
  await conferir(page, 2, /só aceita leitura/);
  await digitar(page, "replica", "SELECT pg_promote();");
  await conferir(page, 2, /a loja já grava nela/);

  // R14: recarregar não perde nada
  await page.reload();
  await expect(page.locator(".passos > li.feita")).toHaveCount(3);

  // R18: religar não liga o banco; ligá-lo como está cria dois primários
  await page.getByRole("button", { name: "Religar primario" }).click();
  await page.getByRole("button", { name: "Abrir terminal de primario" }).click();
  await expect(terminal(page, "primario")).toContainText("primario$");
  await conferir(page, 3, /PostgreSQL dela está desligado/);
  await digitar(page, "primario", "ligar");
  await conferir(page, 3, /Há dois primários/);
  const ultimo = () => docker("exec", maquina("loja"), "tail", "-n1", "/loja/confirmados");
  await expect.poll(ultimo).toContain("primario"); // a loja voltou a gravar no servidor errado
  await digitar(page, "primario", "pg_ctl stop -m fast");
  await expect(terminal(page, "primario")).toContainText("server stopped");
  await digitar(page, "primario", 'pg_rewind -D $PGDATA -R --source-server="host=replica user=postgres dbname=postgres"');
  await expect(terminal(page, "primario")).toContainText("Done!");
  await digitar(page, "primario", "ligar");
  await conferir(page, 3, /só uma máquina aceita escrita\. \d+ pedidos? confirmados? à loja não existem? mais/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });

  // R13, e R19 acima: o que foi gravado no servidor errado se perdeu
  await apagar(page);
  expect(erros).toEqual([]);
});

plantao(async (page) => {
  await expect(page.locator(".maquinas li").first()).toHaveAttribute("data-estado", "desligada");
  await expect(page.getByRole("button", { name: /Religar/ })).toHaveCount(0);
  await sugerido(page, 2, 0);
});
