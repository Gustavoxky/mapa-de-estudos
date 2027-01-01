import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";

const ROTULO = "label=com.docker.compose.project=mapa-primario-caiu";
const docker = (...args: string[]) => execFileSync("docker", args, { encoding: "utf8" }).trim();
const sobras = () => [docker("ps", "-aq", "--filter", ROTULO), docker("volume", "ls", "-q", "--filter", ROTULO), docker("network", "ls", "-q", "--filter", ROTULO)].join("");

// Não apaga um cenário que a pessoa esteja usando.
test.beforeAll(() => { if (sobras()) throw new Error("O cenário já está no ar: apague-o no app antes de testar."); });
test.afterAll(() => { if (sobras()) execFileSync("docker", ["compose", "-p", "mapa-primario-caiu", "-f", "modulos/cenarios/ambientes/primario-caiu/compose.yaml", "down", "-v", "-t", "1"]); });

const terminal = (page: Page, nome: string) => page.getByRole("group", { name: `Terminal de ${nome}` });
async function digitar(page: Page, nome: string, texto: string) {
  await terminal(page, nome).locator("textarea").focus();
  await page.keyboard.type(texto);
  await page.keyboard.press("Enter");
}
async function conferir(page: Page, etapa: number, esperado: RegExp) {
  const passo = page.locator(".passos > li").nth(etapa);
  await expect(async () => {
    await passo.getByRole("button", { name: "Conferir" }).click();
    await expect(passo.locator(".veredito")).toHaveText(esperado, { timeout: 3000 });
  }).toPass({ timeout: 20_000 });
}

test("o primário cai, a réplica assume e o antigo volta como réplica", async ({ page }) => {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await page.goto("/cenarios/primario-caiu");
  await page.getByRole("button", { name: "Subir o cenário" }).click();
  await expect(page.locator('.maquinas li[data-estado="ligada"]')).toHaveCount(3, { timeout: 90_000 });
  await expect(page.getByLabel("Logs das máquinas")).toContainText("Gravando em: primario");

  // R17: sem portas, sem internet, com limites
  const ids = docker("ps", "-q", "--filter", ROTULO).split("\n");
  for (const c of JSON.parse(docker("inspect", ...ids))) {
    expect(Object.values(c.NetworkSettings.Ports).filter(Boolean)).toEqual([]);
    expect(c.HostConfig.Memory).toBeGreaterThan(0);
    expect(c.HostConfig.PidsLimit).toBeGreaterThan(0);
    expect(c.HostConfig.NanoCpus).toBeGreaterThan(0);
    for (const m of c.Mounts) if (m.Type === "bind") expect(m.RW).toBe(false);
  }
  expect(docker("network", "inspect", "mapa-primario-caiu_interna", "--format", "{{.Internal}}")).toBe("true");

  await conferir(page, 1, /continua ligada/);
  await conferir(page, 0, /recebe o WAL/);

  // R11: terminal de verdade, com programa interativo, acento e Ctrl+C
  await page.getByRole("button", { name: "Abrir terminal de replica" }).click();
  const t = terminal(page, "replica");
  await expect(t).toContainText("replica$");
  await digitar(page, "replica", "echo ação-$((40+2)); tty");
  await expect(t).toContainText("ação-42");
  await expect(t).toContainText("/dev/pts/");
  await digitar(page, "replica", "sleep 600");
  await page.keyboard.press("Control+c");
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
  const ultimo = () => docker("exec", docker("ps", "-q", "--filter", ROTULO, "--filter", "label=com.docker.compose.service=loja"), "tail", "-n1", "/loja/confirmados");
  await expect.poll(ultimo).toContain("primario"); // a loja voltou a gravar no servidor errado
  await digitar(page, "primario", "pg_ctl stop -m fast");
  await expect(terminal(page, "primario")).toContainText("server stopped");
  await digitar(page, "primario", 'pg_rewind -D $PGDATA -R --source-server="host=replica user=postgres dbname=postgres"');
  await expect(terminal(page, "primario")).toContainText("Done!");
  await digitar(page, "primario", "ligar");
  await conferir(page, 3, /só uma máquina aceita escrita\. \d+ pedidos? confirmados? à loja não existem? mais/);
  await page.screenshot({ path: test.info().outputPath("fim.png") });

  // R13, e R19 acima: o que foi gravado no servidor errado se perdeu
  await page.getByRole("button", { name: "Apagar o cenário" }).click();
  await expect(page.getByRole("button", { name: "Subir o cenário" })).toBeEnabled({ timeout: 30_000 });
  expect(sobras()).toBe("");
  expect(erros).toEqual([]);
});
