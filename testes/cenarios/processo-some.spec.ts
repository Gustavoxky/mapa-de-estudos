import { expect, test } from "@playwright/test";
import { docker, preparar, terminal } from "./ajuda";

const { subir, apagar, conferir, sugerido, plantao, maquina } = preparar("processo-some");

test.describe.configure({ mode: "default" }); // os testes usam as mesmas máquinas

test("o vazamento é achado e estancado, e publicar deixa de perder pedidos", async ({ page }) => {
  test.setTimeout(180_000);
  const erros = await subir(page, 2);
  const publicar = () => page.getByRole("button", { name: "Publicar de novo" }).click();
  await conferir(page, 0, /ainda não sumiu/);
  await conferir(page, 0, /Falta o retrato/, 70_000);
  await sugerido(page, 0, 0);
  await expect(terminal(page, "recibos")).toContainText(/ 137/);
  await page.waitForTimeout(8000);
  await sugerido(page, 0, 1);
  await expect(terminal(page, "recibos")).toContainText("/app/recibos.py:6");
  await conferir(page, 0, /MB presos/);

  await sugerido(page, 1, 1);
  await conferir(page, 1, /segundos de vida/);
  await conferir(page, 1, /está estável/, 50_000);

  await conferir(page, 2, /Falta uma publicação/);
  await publicar();
  await conferir(page, 2, /A publicação perdeu \d+ pedidos/, 30_000);
  await sugerido(page, 2, 0);
  await page.waitForTimeout(1500);
  await publicar();
  await conferir(page, 2, /nenhum pedido se perdeu/, 30_000);
  await page.screenshot({ path: test.info().outputPath("fim.png") });
  await apagar(page);
  expect(erros).toEqual([]);
});

// O conserto de cada causa do mesmo alerta. 013 R4: os das outras, juntos, não bastam.
const recibos = (comando: string) => docker("exec", maquina("recibos"), "bash", "-c", comando);
const limitar = "sed -i 's/maxsize=None/maxsize=50/' /app/recibos.py", esperar = "[ ! -f /app/vigia.conf ] || echo prazo=5 > /app/vigia.conf", soltar = "[ ! -f /app/fiscal.py ] || sed -i 's/^        mandar_resumo()/        await asyncio.to_thread(mandar_resumo)/' /app/fiscal.py";
const aplicar = (...consertos: string[]) => recibos([...consertos, "kill $(cat /app/pid)"].join("; "));

plantao(async (page, verificar) => {
  aplicar(esperar, soltar);
  await verificar(/O problema continua/);
  await sugerido(page, 1, 1);
});

plantao(async (page, verificar) => {
  await page.waitForTimeout(20_000);
  expect(recibos("tail -n1 /app/saidas; grep -w oom_kill /sys/fs/cgroup/memory.events")).toMatch(/ 137\noom_kill 0$/);
  aplicar(limitar, soltar);
  await verificar(/O problema continua/);
  aplicar(esperar);
}, "processo-some.vigia");

plantao(async (page, verificar) => {
  await page.waitForTimeout(25_000);
  expect(recibos("test ! -e /app/saidas && echo nunca")).toBe("nunca"); // ninguém morreu
  aplicar(limitar, esperar);
  await verificar(/O problema continua/);
  aplicar(soltar);
}, "processo-some.pausa");
