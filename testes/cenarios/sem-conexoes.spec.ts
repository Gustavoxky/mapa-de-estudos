import { expect, test } from "@playwright/test";
import { docker, preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, plantao, maquina } = preparar("sem-conexoes");

test.describe.configure({ mode: "default" }); // os testes usam as mesmas máquinas

test("o vazamento é contido, e a loja tem lugar mesmo com o banco lotado por outro", async ({ page }) => {
  const erros = await subir(page, 2);
  await conferir(page, 0, /não está gravando.*relatorio tem \d+ sessões/, 40_000);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "banco")).toContainText("idle in transaction");
  await sugerido(page, 0, 1);
  await conferir(page, 0, /voltou a gravar/);
  await conferir(page, 1, /quantas conexões quiser/);
  await sugerido(page, 1, 0);
  await conferir(page, 1, /só dentro do espaço dele/, 30_000);

  await conferir(page, 2, /ainda não estreou/);
  await page.getByRole("button", { name: "Estrear o painel novo" }).click();
  await conferir(page, 2, /Nenhuma conexão está reservada/);
  await sugerido(page, 2, 0);
  await expect(terminal(page, "banco")).toContainText("GRANT ROLE");
  await page.getByRole("button", { name: "Reiniciar banco" }).click();
  await conferir(page, 2, /a loja continua gravando/, 40_000);
  await page.waitForTimeout(5000);
  await conferir(page, 2, /a loja continua gravando/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});

// O conserto de cada causa do mesmo alerta. 013 R4: os das outras, juntos, não bastam.
const sql = (texto: string) => docker("exec", "-u", "postgres", maquina("banco"), "psql", "-Xqc", texto);
const derrubar = () => sql("SELECT count(pg_terminate_backend(pid)) FROM pg_stat_activity WHERE usename = 'relatorio'");
const conter = () => { sql("ALTER ROLE relatorio CONNECTION LIMIT 5"); sql("ALTER ROLE relatorio SET idle_in_transaction_session_timeout = '10s'"); derrubar(); };
const destravar = () => { sql("REVOKE MAINTAIN ON pedidos FROM relatorio"); derrubar(); };
const liberar = () => sql("ALTER ROLE loja RESET default_transaction_read_only");

plantao(async (page, verificar) => {
  await page.waitForTimeout(25_000); // o vazamento ocupa tudo
  liberar();
  destravar(); // derruba as sessões, o que alivia sem durar
  await verificar(/o problema voltou/);
  await sugerido(page, 1, 0);
});

plantao(async (page, verificar) => {
  await page.waitForTimeout(18_000);
  expect(sql("SELECT usename, wait_event_type, cardinality(pg_blocking_pids(pid)) FROM pg_stat_activity WHERE usename = 'loja'")).toMatch(/loja +\| Lock +\| +1/);
  liberar();
  conter();
  await verificar(/o problema voltou|O problema continua/);
  destravar();
}, "sem-conexoes.trava");

plantao(async (page, verificar) => {
  await expect(page.getByText(/cannot execute INSERT in a read-only transaction/)).toBeVisible({ timeout: 40_000 });
  conter();
  destravar();
  await verificar(/O problema continua/);
  // R5: a página do roteiro não trata estas máquinas como suas
  const outra = await page.context().newPage();
  await outra.goto("/cenarios/sem-conexoes");
  await expect(outra.getByText(/são de um plantão, e não deste roteiro/)).toBeVisible();
  await expect(outra.getByRole("button", { name: "Conferir" }).first()).toBeDisabled();
  await outra.close();
  liberar();
}, "sem-conexoes.leitura");
