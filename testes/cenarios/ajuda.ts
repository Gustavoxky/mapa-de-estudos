import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { cenarios } from "@/modulos/cenarios/cenarios";
import { incidentes } from "@/modulos/cenarios/incidentes";

export const docker = (...args: string[]) => execFileSync("docker", args, { encoding: "utf8" }).trim();
export const terminal = (page: Page, nome: string) => page.getByRole("group", { name: `Terminal de ${nome}` });

/** O que todo teste de cenário faz: subir, conferir as regras de segurança, operar pela tela e apagar sem deixar nada. */
export function preparar(id: string) {
  const projeto = `mapa-${id}`, rotulo = `label=com.docker.compose.project=${projeto}`, cenario = cenarios.find((c) => c.id === id)!;
  const sobras = () => [docker("ps", "-aq", "--filter", rotulo), docker("volume", "ls", "-q", "--filter", rotulo), docker("network", "ls", "-q", "--filter", rotulo)].join("");
  // Não apaga um cenário que a pessoa esteja usando.
  let meu = false;
  test.beforeAll(() => { if (sobras()) throw new Error(`O cenário ${id} já está no ar: apague-o no app antes de testar.`); meu = true; });
  test.afterAll(() => { if (meu && sobras()) execFileSync("docker", ["compose", "-p", projeto, "-f", `modulos/cenarios/ambientes/${id}/compose.yaml`, "down", "-v", "-t", "1"], { stdio: "ignore" }); });

  const digitar = async (page: Page, nome: string, texto: string) => {
    await terminal(page, nome).scrollIntoViewIfNeeded(); // fora da parte visível, o terminal não redesenha
    await terminal(page, nome).locator("textarea").focus();
    await page.keyboard.type(texto);
    await page.keyboard.press("Enter");
  };
  const abrir = async (page: Page, nome: string) => {
    await page.getByRole("button", { name: `Abrir terminal de ${nome}` }).click();
    await expect(terminal(page, nome)).toContainText(`${nome}$`);
  };
  return {
    maquina: (servico: string) => docker("ps", "-q", "--filter", rotulo, "--filter", `label=com.docker.compose.service=${servico}`),
    digitar, abrir,
    /** Digita um comando sugerido pelo roteiro, no terminal que ele indica. */
    async sugerido(page: Page, etapa: number, n: number) {
      const { onde, texto } = cenario.etapas[etapa]!.comandos[n]!;
      await abrir(page, onde);
      await digitar(page, onde, texto);
    },
    async conferir(page: Page, etapa: number, esperado: RegExp, limite = 20_000) {
      const passo = page.locator(".passos > li").nth(etapa);
      await expect(async () => {
        await passo.getByRole("button", { name: "Conferir" }).click({ timeout: 15_000 });
        await expect(passo.locator(".veredito")).toHaveText(esperado, { timeout: 3000 });
      }).toPass({ timeout: limite });
    },
    async subir(page: Page, maquinas: number, semAjuda = false) {
      const erros: string[] = [];
      page.on("pageerror", (e) => erros.push(e.message));
      await page.goto(`/cenarios/${id}`);
      if (semAjuda) await page.getByRole("checkbox", { name: /^Sem ajuda/ }).check();
      await page.getByRole("button", { name: "Subir o cenário" }).click();
      await expect(page.locator('.maquinas li[data-estado="ligada"]')).toHaveCount(maquinas, { timeout: 110_000 });
      // 001 R17: sem portas, sem internet, com limites
      for (const c of JSON.parse(docker("inspect", ...docker("ps", "-q", "--filter", rotulo).split("\n")))) {
        expect(Object.values(c.NetworkSettings.Ports).filter(Boolean)).toEqual([]);
        expect(c.HostConfig.Memory).toBeGreaterThan(0);
        expect(c.HostConfig.PidsLimit).toBeGreaterThan(0);
        expect(c.HostConfig.NanoCpus).toBeGreaterThan(0);
        for (const m of c.Mounts) if (m.Type === "bind") expect(m.RW).toBe(false);
      }
      const redes = docker("network", "ls", "-q", "--filter", rotulo).split("\n");
      expect(new Set(docker("network", "inspect", ...redes, "--format", "{{.Internal}}").split("\n"))).toEqual(new Set(["true"]));
      return erros;
    },
    /** O mesmo cenário pelo plantão: só o alerta na tela, recusado enquanto está quebrado e aceito quando `resolver` termina. */
    plantao(resolver: (page: Page, verificar: (esperado: RegExp) => Promise<void>) => Promise<void>, causa = id) {
      const incidente = incidentes.find((i) => i.id === causa)!, nome = incidente.nome ?? cenario.nome;
      test(`no plantão ${causa}, só o alerta aparece, e o conserto precisa durar`, async ({ page }) => {
        test.setTimeout(300_000);
        // o sorteio tem teste próprio; aqui o incidente já vem escolhido
        await page.addInitScript((i) => { if (!localStorage.getItem("mapa-estudos-plantao")) localStorage.setItem("mapa-estudos-plantao", JSON.stringify({ id: i })); }, causa);
        await page.goto("/cenarios/plantao");
        await page.getByRole("button", { name: "Subir as máquinas" }).click();
        await expect(page.getByRole("button", { name: "Acho que resolvi" })).toBeEnabled({ timeout: 110_000 });
        await expect(page.getByText(incidente.alerta)).toBeVisible();
        for (const n of [nome, cenario.nome]) await expect(page.getByText(n, { exact: true })).toHaveCount(0);
        for (const etapa of incidente.etapas) {
          const r = await page.request.post(`/api/local/cenarios/${id}/conferir`, { headers: { "x-mapa-local": "1", origin: new URL(page.url()).origin }, data: { etapa } });
          expect((await r.json()).passou).toBe(false);
        }
        const resposta = page.locator(".roteiro .veredito");
        await resolver(page, async (esperado) => {
          await page.getByRole("button", { name: "Acho que resolvi" }).click();
          await expect(page.getByRole("button", { name: "Acho que resolvi" })).toBeVisible({ timeout: 120_000 });
          await expect(resposta).toHaveText(esperado);
        });
        await page.getByRole("button", { name: "Acho que resolvi" }).click();
        await expect(page.getByRole("heading", { name: /^Resolvido em/ })).toBeVisible({ timeout: 120_000 });
        // 009 R2: antes do relatório, nem o nome nem a referência
        for (const n of [nome, cenario.nome]) await expect(page.getByText(n, { exact: true })).toHaveCount(0);
        for (const parte of ["O que causou", "Impacto", "Como evitar a próxima"]) await page.getByLabel(parte).fill(`Teste: ${parte}`);
        await page.getByRole("button", { name: "Comparar com a referência" }).click();
        await page.getByRole("checkbox").first().check();
        await expect(page.getByRole("heading", { name: nome })).toBeVisible();
        await page.screenshot({ path: test.info().outputPath("plantao.png") });
        await page.getByRole("button", { name: "Apagar as máquinas e encerrar" }).click();
        await expect(page.getByRole("link", { name: new RegExp(`${nome}.*melhor tempo.*1 de \\d pontos`) })).toBeVisible({ timeout: 30_000 });
        expect(sobras()).toBe("");
      });
    },
    async apagar(page: Page) {
      await page.getByRole("button", { name: "Apagar o cenário" }).click();
      await expect(page.getByRole("button", { name: "Subir o cenário" })).toBeEnabled({ timeout: 30_000 });
      expect(sobras()).toBe("");
    },
  };
}
