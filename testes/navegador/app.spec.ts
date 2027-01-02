import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test as base } from "@playwright/test";

/** Todo teste falha se a página registrar um erro, inclusive de hidratação. */
const RAIZ = process.env.RAIZ ?? "";
const test = base.extend<{ semErros: void }>({
  page: async ({ page }, use) => {
    const ir = page.goto.bind(page);
    page.goto = (url, opcoes) => ir(RAIZ + url, opcoes);
    await use(page);
  },
  semErros: [async ({ page }, use) => {
    const erros: string[] = [];
    page.on("pageerror", (e) => erros.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && !/404|example\.com/.test(m.text())) erros.push(m.text()); });
    await use();
    expect(erros).toEqual([]);
  }, { auto: true }],
});

test("do mapa à revisão, com o progresso guardado", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Pentest/ }).click();
  await page.locator(".painel li a").first().click();
  await expect(page).toHaveURL(/\/aulas\/pentest-1\/?$/);
  await page.getByRole("button", { name: /^Concluir/ }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Desmarcar conclusão" })).toBeVisible();

  await page.getByRole("link", { name: "Revisão" }).click();
  await expect(page.getByText(/^2 cartões para hoje/)).toBeVisible();
  await page.getByRole("button", { name: "Ver resposta" }).click();
  await page.getByRole("button", { name: "Acertei" }).click();
  await expect(page.getByText(/^1 cartão para hoje/)).toBeVisible();

  await page.getByRole("link", { name: "Início", exact: true }).click();
  await expect(page.getByRole("button", { name: /^Pentest/ })).toContainText("1 de 25 aulas");
});

test("busca sem acento, abre a aula e volta", async ({ page }) => {
  await page.goto("/plano");
  await page.getByRole("searchbox").pressSequentially("monolito modular", { delay: 20 });
  await expect(page).toHaveURL(/\/busca\/?\?q=monolito%20modular$/);
  await page.locator(".item").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Monólito modular na prática");
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await page.goBack();
  await expect(page.locator(".item").first()).toContainText("Monólito modular na prática");
  await expect(page.getByRole("searchbox")).toHaveValue("monolito modular");
  await page.goBack();
  await expect(page).toHaveURL(/\/plano\/?$/);
});

test("abre um endereço de busca direto", async ({ page }) => {
  await page.goto("/busca?q=raft");
  await expect(page.getByRole("heading", { name: /resultados?$/ })).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveValue("raft");
});

test("a aula é legível sem JavaScript", async ({ browser, baseURL }) => {
  const contexto = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await contexto.newPage();
  await page.goto(`${RAIZ}/aulas/engenharia-9`);
  await expect(page).toHaveTitle("SQL que responde perguntas · Mapa de estudos");
  await expect(page.getByRole("heading", { name: "Quatro armadilhas" })).toBeVisible();
  await contexto.close();
});

test("endereço desconhecido devolve 404 em português", async ({ page }) => {
  const r = await page.goto("/aulas/nao-existe");
  expect(r!.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
});

test("envia cabeçalhos de proteção", async ({ request }) => {
  test.skip(!!RAIZ, "o GitHub Pages não aceita cabeçalhos próprios");
  const h = (await request.get("/")).headers();
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("as aulas ficam ao lado das trilhas no computador e abaixo no celular", async ({ page }, info) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Pentest/ }).click();
  const tema = (await page.locator(".tema.on").boundingBox())!, painel = (await page.locator(".painel").boundingBox())!;
  if (info.project.name === "celular") expect(painel.y).toBeGreaterThanOrEqual(tema.y + tema.height);
  else {
    expect(painel.x).toBeGreaterThan(tema.x + tema.width);
    await page.getByRole("button", { name: /^Pesquisa e criação/ }).click();
    await expect(page.locator(".painel li")).toHaveCount(17);
    await expect(page.locator(".painel")).toBeInViewport({ ratio: 0.99 });
    await page.keyboard.press("End");
    await expect.poll(async () => (await page.locator(".painel h3").boundingBox())!.y).toBeGreaterThan(0);
  }
});

test("no celular, Mais abre os outros destinos e fecha ao navegar", async ({ page }, info) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "Principal" }), mais = menu.getByRole("button", { name: "Mais" });
  if (info.project.name !== "celular") {
    await expect(mais).toBeHidden();
    await menu.getByRole("link", { name: "Sandbox" }).click();
  } else {
    await expect(menu.getByRole("link", { name: "Plantão" })).toBeHidden();
    await mais.click();
    await menu.getByRole("link", { name: "Plantão" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Plantão" })).toBeVisible();
    await expect(menu.getByRole("link", { name: "Plantão" })).toBeHidden();
  }
});

test("é escuro mesmo se o aparelho preferir claro", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const [r, g, b] = await page.evaluate(() => getComputedStyle(document.body).backgroundColor.match(/\d+/g)!.map(Number));
  expect(Math.max(r!, g!, b!)).toBeLessThan(60);
  await expect(page.locator('meta[name="theme-color"]')).toHaveCount(1);
});

test("o índice leva à seção, sem escondê-la sob o cabeçalho", async ({ page }, info) => {
  await page.goto("/aulas/engenharia-9");
  if (info.project.name === "celular") await page.locator("summary", { hasText: "Nesta aula" }).click();
  await page.getByRole("navigation", { name: "Nesta aula" }).getByRole("link", { name: "Funções de janela" }).click();
  await expect(page).toHaveURL(/#funcoes-de-janela$/);
  const titulo = page.getByRole("heading", { name: "Funções de janela" });
  await expect(titulo).toBeInViewport();
  const topo = (await titulo.boundingBox())!.y, barra = (await page.locator("body > header").boundingBox())!;
  // no computador o menu fica na lateral e não cobre nada
  expect(topo).toBeGreaterThanOrEqual(info.project.name === "celular" ? barra.y + barra.height : 0);
});

test("o teclado pula direto para o conteúdo", async ({ page }) => {
  await page.goto("/plano");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Pular para o conteúdo" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

for (const parte of [0, 1, 2]) {
  test(`nenhuma página estoura a largura (${parte + 1} de 3)`, async ({ page, request }) => {
    const aulas: { id: string }[] = await (await request.get(`${RAIZ}/busca.json`)).json();
    const fixas = parte ? [] : ["/", "/revisao", "/plano", "/trilhas/arquitetura", "/busca?q=dados", "/exercicios", "/exercicios/evento-uma-vez", "/prs", "/prs/estorno-parcial", "/prs/cotar-fretes", "/sandbox", "/cenarios", "/cenarios/plantao", "/cenarios/historico", "/cenarios/primario-caiu", "/cenarios/migracao-travada", "/cenarios/tempestade", "/cenarios/credencial-vazada", "/cenarios/apagaram-os-pedidos", "/cenarios/cobranca-dupla", "/cenarios/consulta-lenta", "/cenarios/certificado-vencido", "/cenarios/sem-conexoes", "/cenarios/vendeu-demais", "/cenarios/cache-vencido", "/cenarios/dois-lideres", "/cenarios/fila-travada", "/cenarios/processo-some", "/cenarios/duas-versoes", "/cenarios/endereco-antigo", "/cenarios/pedido-alheio", "/cenarios/busca-silenciosa", "/cenarios/agente-obediente", "/cenarios/assistente-piorou", "/cenarios/custo-disparou", "/cenarios/busca-injetada", "/cenarios/endereco-interno", "/cenarios/token-aceito", "/cenarios/falhas-pequenas", "/cenarios/copia-vazia", "/cenarios/cliente-barulhento", "/cenarios/pacote-trocado", "/cenarios/lentidao-sem-dono"];
    const largas = [];
    for (const url of [...fixas, ...aulas.filter((_, i) => i % 3 === parte).map((a) => `/aulas/${a.id}`)]) {
      await page.goto(url, { waitUntil: "domcontentloaded" });
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) largas.push(url);
    }
    expect(largas).toEqual([]);
  });
}

const comAudio = existsSync("public/audio/indice.json")
  ? Object.entries(JSON.parse(readFileSync("public/audio/indice.json", "utf8")) as Record<string, { duracao: number; capitulos: { inicio: number }[] }>) : [];

test("ouve a aula, pula de parte e retoma de onde parou", async ({ page }) => {
  test.skip(!comAudio.length, "sem áudios gerados: npm run audio");
  const [id, { capitulos }] = comAudio[0]!;
  await page.goto(`/aulas/${id}`);
  await page.getByRole("button", { name: /^Ouvir a aula/ }).click();
  const agora = () => page.locator("audio").evaluate((a: HTMLAudioElement) => a.currentTime);
  await expect(page.getByRole("button", { name: "Pausar" })).toBeVisible();
  await expect.poll(agora).toBeGreaterThan(0.3);
  await page.getByLabel("Velocidade").selectOption("1.5");
  await page.getByLabel("Parte da aula").selectOption("1");
  await expect.poll(agora).toBeGreaterThan(capitulos[1]!.inicio);
  expect(await page.locator("audio").evaluate((a: HTMLAudioElement) => a.playbackRate)).toBe(1.5);
  await page.getByRole("button", { name: "Pausar" }).click();
  await page.reload();
  await page.getByRole("button", { name: /^Ouvir a aula/ }).click();
  await expect.poll(agora).toBeGreaterThan(capitulos[1]!.inicio - 1);
  await expect(page.getByLabel("Velocidade")).toHaveValue("1.5");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

test("ao terminar, segue para a próxima aula e continua tocando", async ({ page }) => {
  const par = comAudio.find(([id]) => comAudio.some(([o]) => o === id.replace(/\d+$/, (n) => String(Number(n) + 1))));
  test.skip(!par, "sem duas aulas seguidas em áudio");
  await page.goto(`/aulas/${par![0]}`);
  await page.getByRole("button", { name: /^Ouvir a aula/ }).click();
  await page.locator("audio").evaluate((a: HTMLAudioElement) => new Promise<void>((r) => {
    const ir = () => { a.currentTime = a.duration - 0.5; r(); };
    if (a.readyState) ir(); else a.onloadedmetadata = ir;
  }));
  await expect(page).not.toHaveURL(new RegExp(`${par![0]}/?$`));
  await expect(page.getByRole("button", { name: "Pausar" })).toBeVisible();
});

test("no celular o menu fica no rodapé, e trocar de trilha não tira o tema tocado do lugar", async ({ page }, info) => {
  test.skip(info.project.name !== "celular", "no computador o menu fica na lateral");
  await page.goto("/");
  const menu = (await page.getByRole("navigation", { name: "Principal" }).boundingBox())!;
  expect(menu.y + menu.height).toBeCloseTo(page.viewportSize()!.height, 0);
  const tema = page.getByRole("button", { name: /^Pentest/ });
  await tema.evaluate((e) => e.scrollIntoView({ block: "center" }));
  const antes = (await tema.boundingBox())!.y;
  await tema.click();
  await expect(tema).toHaveAttribute("aria-expanded", "true");
  expect(Math.abs((await tema.boundingBox())!.y - antes)).toBeLessThan(3);
});

test("sem o app local, os cenários oferecem o download e a API não atende", async ({ page, request }, info) => {
  await page.goto("/cenarios/primario-caiu");
  const baixar = page.getByRole("link", { name: /^Baixar para/ });
  if (info.project.name === "celular") {
    await expect(page.getByText(/Abra esta página em um deles/)).toBeVisible();
    await expect(baixar).toHaveCount(0);
  } else {
    // o navegador de teste se apresenta como Windows
    await expect(baixar).toHaveAttribute("href", /releases\/latest\/download\/mapa-de-estudos-windows-x64\.zip$/);
    await expect(page.getByText(/^irm .*instalar\.ps1 \| iex$/)).toBeVisible();
    await page.goto("/");
    await expect(baixar).toBeVisible();
  }
  await expect(page.getByRole("button", { name: /Subir|Conferir/ })).toHaveCount(0);
  expect((await request.get(`${RAIZ}/api/local/diagnostico`, { headers: { "x-mapa-local": "1" } })).status()).toBe(404);
});

test("copia o código sem o texto do botão", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/aulas/engenharia-9");
  const bloco = page.locator(".texto pre").first();
  await bloco.hover();
  await page.getByRole("button", { name: "Copiar o código" }).first().click();
  await expect(page.getByRole("button", { name: "Copiado" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe((await bloco.textContent())!.trimEnd());
});

test("o índice acompanha a leitura", async ({ page }, info) => {
  test.skip(info.project.name === "celular", "no celular o índice fica recolhido");
  await page.goto("/aulas/engenharia-9");
  await page.getByRole("heading", { name: "Consultas em etapas" }).evaluate((e) => e.scrollIntoView());
  await expect(page.locator(".indice.largo [aria-current]")).toHaveText("Consultas em etapas");
});

test("executa e altera o exemplo de uma aula", async ({ page }) => {
  await page.goto("/aulas/problemas-abertos-2");
  await page.getByRole("button", { name: "Executar e editar" }).click();
  await expect(page.getByLabel("Resultado")).toContainText("(111, 9232)", { timeout: 20_000 });
  const editor = page.getByLabel("Código em Python");
  await editor.fill("for i in range(2):");
  await editor.press("End");
  await editor.press("Enter");
  await editor.pressSequentially("print('volta', i)");
  await editor.press("ControlOrMeta+Enter");
  await expect(page.getByLabel("Resultado")).toHaveText("volta 0\nvolta 1");
  await page.getByRole("button", { name: "Restaurar", exact: true }).click();
  await expect(editor).toHaveValue(/def collatz/);
  await page.getByRole("button", { name: "Fechar" }).click();
  await expect(page.getByRole("button", { name: "Executar e editar" })).toBeVisible();
});

test("o sandbox para um laço infinito, mostra o erro e não acessa a internet", async ({ page }) => {
  await page.goto("/sandbox");
  const editor = page.getByLabel("Código em Python");
  const rodar = async (codigo: string) => { await editor.fill(codigo); await page.getByRole("button", { name: "Executar", exact: true }).click(); };
  await rodar("print('começou')\nwhile True: pass");
  await expect(page.getByLabel("Resultado")).toContainText("começou", { timeout: 20_000 });
  await page.getByRole("button", { name: "Parar", exact: true }).click();
  await expect(page.getByLabel("Resultado")).toContainText("Execução interrompida");
  await rodar("x = 1\nprint(1 / 0)");
  await expect(page.getByLabel("Resultado")).toContainText('File "sandbox.py", line 2', { timeout: 20_000 });
  await rodar("from js import fetch\nr = await fetch('https://example.com', mode='no-cors')\nprint('saiu')");
  await expect(page.getByText("Terminou com erro.")).toBeVisible();
  await expect(page.getByLabel("Resultado")).not.toHaveText("saiu");
});

test("o banco recomeça a cada execução e o rascunho fica guardado", async ({ page }) => {
  await page.goto("/sandbox");
  await page.getByRole("button", { name: "SQL", exact: true }).click();
  await page.getByLabel("Código em PostgreSQL").fill("DELETE FROM pedidos; SELECT count(*) AS n FROM pedidos;");
  for (let vez = 0; vez < 2; vez++) {
    await page.getByRole("button", { name: "Executar", exact: true }).click();
    await expect(page.getByText("Terminou sem erros.")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByLabel("Resultado")).toHaveText("DELETE: 4 linhas\nn\n-\n0\n(1 linha)");
  }
  await page.reload();
  await expect(page.getByLabel("Código em PostgreSQL")).toHaveValue(/^DELETE FROM pedidos/);
});

for (const aba of ["Python", "SQL"]) {
  test(`todos os exemplos em ${aba} executam`, async ({ page }, info) => {
    test.skip(info.project.name !== "computador", "o motor é o mesmo no celular");
    test.setTimeout(90_000);
    await page.goto("/sandbox");
    await page.getByRole("button", { name: aba, exact: true }).click();
    const ids = await page.locator("[data-exemplo]").evaluateAll((os) => os.map((o) => (o as HTMLElement).dataset.exemplo!));
    expect(ids.length).toBeGreaterThan(aba === "Python" ? 40 : 12);
    const falhas: string[] = [];
    for (const id of ids) {
      await page.locator(`[data-exemplo="${id}"]`).click();
      await page.getByRole("button", { name: "Executar", exact: true }).click();
      await expect(page.locator(".situacao")).toHaveText(/^Terminou/, { timeout: 30_000 });
      const saida = await page.getByLabel("Resultado").innerText();
      if (!saida.trim() || /Nada foi impresso/.test(saida) || !/^(?!\w+: ok$).+/m.test(saida)) falhas.push(`${id}: não mostra resultado`);
      if (!(await page.locator(".situacao").innerText()).includes("sem erros")) falhas.push(`${id}: ${await page.getByLabel("Resultado").innerText()}`);
    }
    expect(falhas).toEqual([]);
  });
}

test("acha um exemplo pela lista do sandbox e protege o que foi escrito", async ({ page }) => {
  await page.goto("/sandbox");
  const editor = page.getByLabel("Código em Python");
  await page.getByLabel("Filtrar exemplos").fill("construcoes guloso");
  await page.getByRole("button", { name: /Uma busca honesta/ }).click();
  await expect(editor).toHaveValue(/def guloso/);
  await expect(editor).toBeInViewport();
  await expect(page.getByRole("link", { name: "Buscar construções com IA" })).toBeVisible();
  await editor.fill("meu = 1");
  page.once("dialog", (d) => void d.dismiss());
  await page.getByRole("button", { name: "Código livre" }).click();
  await expect(editor).toHaveValue("meu = 1");
  await page.getByLabel("Filtrar exemplos").fill("zzzz");
  await expect(page.getByText("Nenhum exemplo com esse texto.")).toBeVisible();
});

test("mostra um resultado mesmo sem print, e o exemplo da aula traz a demonstração", async ({ page }) => {
  await page.goto("/sandbox");
  const editor = page.getByLabel("Código em Python");
  for (const [codigo, saida] of [["1.0 + 1", "2.0"], ["x = 3\nnome = 'Ana'", "Nada foi impresso. Valores ao final:\nx = 3\nnome = 'Ana'"],
    ["def f(): pass", "Nada foi impresso. Definido, mas ainda não usado: f"]]) {
    await editor.fill(codigo!);
    await page.getByRole("button", { name: "Executar", exact: true }).click();
    await expect(page.getByLabel("Resultado")).toHaveText(saida!, { timeout: 20_000 });
  }
  await page.goto("/aulas/ia-3");
  await expect(page.locator(".demonstracao").first()).toBeHidden();
  await page.getByRole("button", { name: "Executar e editar" }).first().click();
  await expect(page.getByLabel("Resultado").first()).toContainText("Entrega urgente!'} -> outro", { timeout: 20_000 });
});

test("com rede lenta, digitar a busca não perde letras nem a página anterior", async ({ page }) => {
  let pedidos = 0;
  await page.route(/\/busca\/?(index\.txt)?\?/, async (r) => { pedidos++; await new Promise((ok) => setTimeout(ok, 400)); await r.continue(); });
  await page.goto("/plano");
  await page.getByRole("searchbox").pressSequentially("monolito modular", { delay: 20 });
  await expect(page).toHaveURL(/\/busca\/?\?q=monolito%20modular$/);
  await expect(page.locator(".item").first()).toContainText("Monólito modular na prática");
  expect(pedidos).toBeLessThan(4);
  await page.goBack();
  await expect(page).toHaveURL(/\/plano\/?$/);
});

const exercicios = [...readFileSync(join("conteudo", "exercicios.md"), "utf8").matchAll(/^## \[(.+?)\][\s\S]*?^```(python|sql) inicio/gm)].map((m) => ({ id: m[1]!, linguagem: m[2]! }));
for (const parte of [0, 1, 2]) {
  test(`cada exercício recusa o código inicial e aceita a solução (${parte + 1} de 3)`, async ({ page }, info) => {
    test.skip(info.project.name !== "computador", "a correção é a mesma no celular");
    test.setTimeout(120_000);
    expect(exercicios.length).toBeGreaterThan(20);
    const falhas: string[] = [];
    for (const { id, linguagem } of exercicios.filter((_, i) => i % 3 === parte)) {
      await page.goto(`/exercicios/${id}`);
      const editor = page.getByLabel(linguagem === "sql" ? "Código em PostgreSQL" : "Código em Python");
      for (const [codigo, esperado] of [[null, /^(Ainda não|Terminou com erro)/], [await page.locator("[data-solucao]").textContent(), /^Certo!/]] as const) {
        if (codigo) await editor.fill(codigo);
        await page.getByRole("button", { name: "Conferir", exact: true }).click();
        await expect(page.locator(".situacao")).toHaveText(/^(Certo|Ainda não|Terminou)/, { timeout: 30_000 });
        if (!esperado.test(await page.locator(".situacao").innerText())) falhas.push(`${id} (${codigo ? "solução" : "início"}): ${await page.getByLabel("Resultado").innerText()}`);
      }
    }
    expect(falhas).toEqual([]);
  });
}

test("da trilha à aula e ao cenário, com o que já foi feito contado e levado na cópia", async ({ page, browser, baseURL }, info) => {
  await page.goto("/trilhas/arquitetura");
  await page.getByRole("link", { name: /Um sistema, muitos clientes.*com cenário/ }).click();
  await page.getByRole("complementary").getByRole("link", { name: /Um cliente derruba os outros/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Um cliente derruba os outros" })).toBeVisible();

  // o que uma versão anterior guardou entra no progresso ao abrir a lista
  await page.evaluate(() => {
    localStorage.setItem("mapa-estudos-cenario-cliente-barulhento", '{"vez":"a","etapas":[0,1,2]}');
    localStorage.setItem("mapa-estudos-cenario-dois-lideres", '{"vez":"b","etapas":[0]}');
  });
  await page.goto("/cenarios");
  await expect(page.getByRole("link", { name: /Um cliente derruba os outros.*concluído/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Dois líderes.*1 de 3 feitas/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Carga e operação 1 de 7" })).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("main").getByRole("link", { name: "Cenários 1 de 30" })).toBeVisible();

  const espera = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar uma cópia" }).click();
  const arquivo = info.outputPath("copia.json");
  await (await espera).saveAs(arquivo);
  const outro = await (await browser.newContext({ baseURL })).newPage();
  await outro.goto(`${RAIZ}/cenarios`);
  await expect(outro.getByRole("link", { name: /concluído/ })).toHaveCount(0);
  await outro.getByLabel("Arquivo da cópia").setInputFiles(arquivo);
  await expect(outro.getByText(/^Cópia restaurada: .* e 1 cenário\./)).toBeVisible();
  await expect(outro.getByRole("link", { name: /Um cliente derruba os outros.*concluído/ })).toBeVisible();
  await outro.context().close();
});

test("resolve um exercício com dica, e a cópia leva o progresso para outro navegador", async ({ page, browser, baseURL }, info) => {
  await page.goto("/aulas/engenharia-2");
  await page.getByRole("link", { name: /Centavos que não somem/ }).click();
  await page.getByRole("button", { name: "Mostrar uma dica (1 de 2)" }).click();
  await expect(page.locator(".dica")).toContainText("inteiros");
  const editor = page.getByLabel("Código em Python");
  await editor.fill("def dividir(total, pessoas):\n    return [total // pessoas] * pessoas");
  await editor.press("ControlOrMeta+Enter");
  await expect(page.getByText(/^Ainda não/)).toBeVisible({ timeout: 20_000 });
  await expect(page.getByLabel("Resultado")).toContainText("esperado: [334, 333, 333]");
  await editor.fill("def dividir(total, pessoas):\n    p, s = divmod(total, pessoas)\n    return [p + (i < s) for i in range(pessoas)]");
  await page.getByRole("button", { name: "Conferir", exact: true }).click();
  await expect(page.getByText(/^Exercício resolvido/)).toBeVisible();

  const espera = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar uma cópia" }).click();
  const arquivo = info.outputPath("copia.json");
  await (await espera).saveAs(arquivo);

  const outro = await (await browser.newContext({ baseURL })).newPage();
  await outro.goto(`${RAIZ}/exercicios`);
  await expect(outro.getByRole("link", { name: /resolvido/ })).toHaveCount(0);
  await outro.getByLabel("Arquivo da cópia").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(outro.getByText(/^Não encontrei progresso/)).toBeVisible();
  await outro.getByLabel("Arquivo da cópia").setInputFiles(arquivo);
  await expect(outro.getByText(/^Cópia restaurada: .* 1 exercícios?/)).toBeVisible();
  await expect(outro.getByRole("link", { name: /Centavos que não somem.*resolvido/ })).toBeVisible();
  await outro.context().close();
});

test("a aula de inglês fala as frases com a voz do navegador", async ({ page }) => {
  await page.addInitScript(() => {
    const ditas: string[] = [];
    Object.assign(window, { ditas });
    speechSynthesis.speak = (f) => { ditas.push(`${f.lang} ${f.rate.toFixed(2)} ${f.text}`); };
  });
  await page.goto("/aulas/ingles-7");
  await page.getByRole("button", { name: "Devagar" }).first().click();
  await expect(page.getByRole("button", { name: "Parar" })).toBeVisible();
  const ditas = await page.evaluate(() => (window as unknown as { ditas: string[] }).ditas);
  expect(ditas).toHaveLength(3);
  expect(ditas[0]).toBe("en-US 0.65 Yesterday I finished the export endpoint.");
  await page.getByRole("button", { name: "Parar" }).click();
  await expect(page.getByRole("button", { name: "Parar" })).toHaveCount(0);
});

test("o plantão sorteia, recomeça depois de recarregar e conta o que era a quem desiste", async ({ page }) => {
  test.skip(!!RAIZ, "o site público só oferece o download");
  // Docker de mentira: tudo no ar, menos um incidente
  const livre = "fila-travada";
  let noAr = false;
  await page.route("**/api/local/**", async (rota) => {
    const [, parte, id, acao] = new URL(rota.request().url()).pathname.match(/local\/([^/]+)\/?([^/]*)\/?([^/]*)/)!;
    if (parte === "diagnostico") return rota.fulfill({ json: { pronto: true, nomeSistema: "macOS", arquitetura: "arm64", processadores: 8, memoria: 1e10, disco: null, ferramentas: [], avisos: [] } });
    if (acao === "subir" || acao === "apagar") { noAr = acao === "subir"; return rota.fulfill({ body: `Container mapa-${id}-loja-1\u001e0` }); }
    if (acao) return rota.fulfill({ body: "" });
    const existe = id !== livre || noAr;
    return rota.fulfill({ json: { existe, vez: existe ? "a" : "", ocupado: false, servicos: existe ? { catalogo: "ligada", loja: "ligada" } : {} } });
  });
  await page.goto("/cenarios");
  await page.getByRole("main").getByRole("link", { name: /^Plantão/ }).click();
  await page.getByRole("button", { name: "Assumir o plantão" }).click();
  await expect(page.getByText(/Alguns produtos aparecem com preço antigo/)).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Desistir e ver o que era" }).click();
  await expect(page.getByRole("heading", { name: "O que era" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Continuar pelo roteiro" })).toHaveAttribute("href", `/cenarios/${livre}`);
  await page.getByRole("button", { name: "Apagar as máquinas e encerrar" }).click();
  await expect(page.getByRole("button", { name: "Assumir o plantão" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Resolvidos/ })).toHaveCount(0);
});

test("o relatório do plantão vem antes da causa, sobrevive à recarga e fica guardado", async ({ page }) => {
  test.skip(!!RAIZ, "o site público só oferece o download");
  let noAr = true;
  await page.route("**/api/local/**", async (rota) => {
    const [, parte, , acao] = new URL(rota.request().url()).pathname.match(/local\/([^/]+)\/?([^/]*)\/?([^/]*)/)!;
    if (parte === "diagnostico") return rota.fulfill({ json: { pronto: true, nomeSistema: "macOS", arquitetura: "arm64", processadores: 8, memoria: 1e10, disco: null, ferramentas: [], avisos: [] } });
    if (acao === "apagar") { noAr = false; return rota.fulfill({ body: "Container mapa-fila-travada-loja-1\u001e0" }); }
    if (acao) return rota.fulfill({ body: "" });
    return rota.fulfill({ json: { existe: noAr, vez: noAr ? "a" : "", ocupado: false, servicos: noAr ? { catalogo: "ligada", loja: "ligada" } : {} } });
  });
  await page.goto("/cenarios/plantao");
  await page.evaluate(() => localStorage.setItem("mapa-estudos-plantao", JSON.stringify({ id: "fila-travada", vez: "a", inicio: Date.now() - 300_000, fim: Date.now(), resolvido: true })));
  await page.reload();
  const comparar = page.getByRole("button", { name: "Comparar com a referência" }), nome = page.getByRole("heading", { name: "A mensagem que trava a fila" });
  await expect(comparar).toBeDisabled();
  await expect(nome).toHaveCount(0);
  await expect(page.getByRole("button", { name: /encerrar/ })).toHaveCount(0);
  await page.getByLabel("O que causou").fill("Formato novo do parceiro");
  await page.getByLabel("Impacto").fill("Preços antigos em uma partição");
  await page.reload();
  await expect(page.getByLabel("O que causou")).toHaveValue("Formato novo do parceiro");
  await page.getByLabel("Como evitar a próxima").fill("Separar a mensagem que falha");
  await comparar.click();
  await expect(nome).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Resolvido em 5 min/ })).toBeFocused();
  await page.getByRole("checkbox", { name: /Um parceiro mudou o formato/ }).check();
  await page.getByRole("checkbox", { name: /é separada/ }).check();
  await page.reload();
  await expect(page.getByText(/2 de 8\.$/)).toBeVisible();
  await page.getByRole("button", { name: "Apagar as máquinas e encerrar" }).click();
  await expect(page.getByRole("link", { name: /A mensagem que trava a fila.*2 de 8 pontos/ })).toBeVisible();
  await page.getByText("2 de 8 pontos no relatório").last().click();
  await expect(page.getByText("Preços antigos em uma partição")).toBeVisible();
  await expect(page.getByText(/^O formato é validado na entrada/)).toBeVisible();
});

test("um cenário vencido aparece na revisão e abre no modo sem ajuda", async ({ page }) => {
  await page.route("**/api/local/**", async (rota) => {
    const parte = new URL(rota.request().url()).pathname.match(/local\/([^/]+)/)![1];
    if (parte === "diagnostico") return rota.fulfill({ json: { pronto: true, nomeSistema: "macOS", arquitetura: "arm64", processadores: 8, memoria: 1e10, disco: null, ferramentas: [], avisos: [] } });
    return rota.fulfill({ json: { existe: false, vez: "", ocupado: false, servicos: {} } });
  });
  await page.goto("/revisao");
  await page.evaluate(() => localStorage.setItem("mapa-estudos-v1", JSON.stringify({ done: {}, cards: {}, cen: { tempestade: { v: true, n: 3, t: 1 }, "disco-cheio": { v: true, n: 4, t: Date.now() } } })));
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Nenhum cartão agora" })).toBeVisible();
  await expect(page.getByRole("link", { name: /O disco encheu/ })).toHaveCount(0);
  await page.getByRole("link", { name: /A tempestade de tentativas.*sem ajuda/ }).click();
  await expect(page.getByText(/^Hora de refazer este cenário/)).toBeVisible();
  if (RAIZ) return; // o site público não sobe máquinas
  const modo = page.getByRole("checkbox", { name: /^Sem ajuda/ });
  await expect(modo).toBeChecked();
  await expect(page.getByText("Comandos", { exact: true })).toHaveCount(0);
  await modo.uncheck();
  await expect(page.getByText("Comandos", { exact: true }).first()).toBeVisible();
});

test("responde uma pergunta do cenário, compara e a que faltou volta na revisão", async ({ page }) => {
  test.skip(!!RAIZ, "o site público só oferece o download");
  let noAr = true;
  await page.route("**/api/local/**", async (rota) => {
    const [, parte, , acao] = new URL(rota.request().url()).pathname.match(/local\/([^/]+)\/?([^/]*)\/?([^/]*)/)!;
    if (parte === "diagnostico") return rota.fulfill({ json: { pronto: true, nomeSistema: "macOS", arquitetura: "arm64", processadores: 8, memoria: 1e10, disco: null, ferramentas: [], avisos: [] } });
    if (acao === "conferir") return rota.fulfill({ json: { passou: true, texto: "Certo." } });
    if (acao) return rota.fulfill({ body: "" });
    return rota.fulfill({ json: { existe: noAr, vez: noAr ? "a" : "", ocupado: false, servicos: noAr ? { banco: "ligada", loja: "ligada" } : {} } });
  });
  await page.goto("/cenarios/vendeu-demais");
  await expect(page.getByLabel(/^Para pensar/)).toHaveCount(0);
  await page.getByRole("button", { name: "Conferir" }).first().click();
  const campo = page.getByRole("textbox", { name: /Que teste o teria reprovado/ }), comparar = page.getByRole("button", { name: "Comparar com a referência" });
  await expect(comparar).toBeDisabled();
  await campo.fill("Um teste com vários compradores");
  await campo.blur();
  await page.reload();
  await expect(campo).toHaveValue("Um teste com vários compradores");
  await expect(page.getByText(/confere um invariante/)).toHaveCount(0);
  await comparar.click();
  await expect(page.getByText(/confere um invariante/)).toBeVisible();
  await expect(page.getByRole("blockquote")).toHaveText("Um teste com vários compradores");
  await page.getByRole("button", { name: "Faltou o essencial" }).click();
  await expect(page.getByText("Esta pergunta entrou na revisão.")).toBeVisible();
  // no dia seguinte, com as máquinas apagadas
  noAr = false;
  await page.evaluate(() => {
    const p = JSON.parse(localStorage.getItem("mapa-estudos-v1")!);
    p.cards["pensar:vendeu-demais:0"].due = 1;
    p.cen["vendeu-demais"] = { v: true, n: 3, t: Date.now() };
    localStorage.setItem("mapa-estudos-v1", JSON.stringify(p));
  });
  await page.goto("/revisao");
  await expect(page.getByText(/1 cartão para hoje/)).toBeVisible();
  await page.getByRole("button", { name: "Ver resposta" }).click();
  await expect(page.getByText(/Depende: Passar nesse teste/)).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Vendeu o que não tinha" }).click();
  await expect(page.getByRole("blockquote")).toHaveText("Um teste com vários compradores");
  await expect(page.getByLabel(/^Para pensar/)).toHaveCount(3);
});

test("revisa um PR: comenta nas linhas, decide, compara e recomeça", async ({ page }) => {
  await page.goto("/aulas/engenharia-10");
  await page.getByRole("link", { name: /^Estorno parcial no painel/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Estorno parcial no painel" })).toBeVisible();
  const enviar = page.getByRole("button", { name: "Enviar e comparar" }), referencia = page.getByText("Aceita valor negativo");
  await expect(enviar).toBeDisabled();
  await expect(referencia).toHaveCount(0);
  const comentar = async (linha: string, peso: string, texto: string) => {
    await page.getByRole("button", { name: linha, exact: true }).click();
    await page.getByLabel(/^Comentário em/).fill(texto);
    await page.getByRole("radio", { name: new RegExp(`^${peso}`) }).check();
    await page.getByRole("button", { name: "Comentar", exact: true }).click();
  };
  await comentar("Comentar loja/estornos.py, linha 18", "impede", "E se vier negativo?");
  await comentar("Comentar migracoes/0142_estornos.sql, linha 8", "impede", "Falta CONCURRENTLY");
  await page.reload();
  await expect(page.getByText("E se vier negativo?")).toBeVisible();
  await expect(page.getByText("2 comentários, 2 que impedem a aprovação.")).toBeVisible();
  await page.getByRole("radio", { name: "Aprovar" }).check();
  await enviar.click();
  await expect(page.getByText("Você decidiu aprovar. A referência decide pedir mudanças. 1 de 6 achados.")).toBeVisible();
  const marcas = page.getByRole("checkbox", { name: "Eu apontei isto" });
  await expect(marcas.first()).toBeChecked();
  await expect(page.getByText(/perto de um destes trechos/)).toBeVisible();
  await marcas.nth(1).check();
  await page.reload();
  await expect(page.getByText(/2 de 6 achados\./)).toBeVisible();
  await expect(page.getByText("E se vier negativo?")).toBeVisible();
  await page.goto("/prs");
  await expect(page.getByRole("link", { name: /Estorno parcial.*revisado, 2 de 6 achados/ })).toBeVisible();
  await page.getByRole("link", { name: /Estorno parcial/ }).click();
  await page.getByRole("button", { name: "Revisar de novo, do zero" }).click();
  await expect(page.getByText("Nenhum comentário até agora.")).toBeVisible();
  await expect(referencia).toHaveCount(0);
});

test("o histórico mostra a evolução, e o início sugere o que treinar", async ({ page }) => {
  await page.goto("/cenarios/historico");
  await expect(page.getByText(/^Nada por aqui ainda/)).toBeVisible();
  await page.goto("/");
  await expect(page.getByText(/^Para treinar/)).toHaveCount(0);
  await page.evaluate(() => {
    const t = Date.now() - 2 * 86_400_000, v = { v: true, n: 3, t };
    localStorage.setItem("mapa-estudos-v1", JSON.stringify({ done: {}, cards: {}, cen: { "pedido-alheio": v, "consulta-lenta": v }, hist: [
      { id: "pedido-alheio", tipo: "cenario", t: t - 9, ok: true, seg: 2400 }, { id: "pedido-alheio", tipo: "plantao", t: t - 5, ok: false, seg: 900 },
      { id: "consulta-lenta", tipo: "cenario", t: t - 4, ok: true, seg: 2040, ajudas: 2 }, { id: "consulta-lenta", tipo: "cenario", t, ok: true, seg: 720, ajudas: 0 },
    ] }));
  });
  await page.reload();
  await expect(page.getByText("Para treinar Segurança:")).toBeVisible();
  await expect(page.getByText(/desistiu em 2 das últimas 2 vezes/)).toBeVisible();
  await page.getByRole("link", { name: "Ver o histórico" }).click();
  await expect(page.getByRole("heading", { name: /^Banco de dados/ })).toContainText("1 de 2 sem ajuda");
  const linha = page.getByText(/2 vezes, a última em .*; de 34 min para 12 min/);
  await linha.click();
  await expect(page.getByText(/concluído com 2 ajudas em 34 min/)).toBeVisible();
  await expect(page.getByText(/concluído sem ajuda em 12 min/)).toBeVisible();
});

test("o app local avisa da versão nova, e dá para desligar a consulta", async ({ page }) => {
  test.skip(!!RAIZ, "o site é sempre a última versão");
  let consultas = 0;
  await page.route("**/api/local/**", async (rota) => {
    const caminho = new URL(rota.request().url()).pathname;
    if (caminho.endsWith("/versao/nova")) { consultas++; return rota.fulfill({ json: { nova: "9.1.0" } }); }
    if (caminho.endsWith("/versao")) return rota.fulfill({ json: { atual: "1.4.0" } });
    return rota.fulfill({ json: { pronto: true, nomeSistema: "macOS", arquitetura: "arm64", processadores: 8, memoria: 1e10, disco: null, ferramentas: [], avisos: [] } });
  });
  await page.goto("/");
  const aviso = page.getByText("Saiu a versão 9.1.0. Você usa a 1.4.0.");
  await aviso.click();
  await expect(page.getByRole("link", { name: "Ver o que mudou" })).toHaveAttribute("href", /releases\/tag\/v9\.1\.0$/);
  await expect(page.getByText("Feche este app antes")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.getByRole("checkbox", { name: /^Versão 1\.4\.0/ }).uncheck();
  await expect(aviso).toHaveCount(0);
  const antes = consultas;
  await page.reload();
  await expect(page.getByRole("checkbox", { name: /^Versão 1\.4\.0/ })).not.toBeChecked();
  expect(consultas).toBe(antes);
});

test("outra causa do mesmo alerta: sobe a certa, não oferece o roteiro e não conta nele", async ({ page }) => {
  test.skip(!!RAIZ, "o site público só oferece o download");
  let noAr = true, variante: string | undefined = "b", pedida: unknown;
  await page.route("**/api/local/**", async (rota) => {
    const [, parte, id, acao] = new URL(rota.request().url()).pathname.match(/local\/([^/]+)\/?([^/]*)\/?([^/]*)/)!;
    if (parte === "diagnostico") return rota.fulfill({ json: { pronto: true, nomeSistema: "macOS", arquitetura: "arm64", processadores: 8, memoria: 1e10, disco: null, ferramentas: [], avisos: [] } });
    if (acao === "subir" || acao === "apagar") { noAr = acao === "subir"; if (noAr) pedida = variante = rota.request().postDataJSON().variante; return rota.fulfill({ body: `Container mapa-${id}-loja-1\u001e0` }); }
    if (acao) return rota.fulfill({ body: "" });
    return rota.fulfill({ json: { existe: noAr, vez: noAr ? `a${variante}` : "", ocupado: false, servicos: noAr ? { banco: "ligada", loja: "ligada" } : {}, ...(variante && { variante }) } });
  });
  await page.goto("/cenarios/sem-conexoes");
  await expect(page.getByText(/são de um plantão, e não deste roteiro/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Conferir" }).first()).toBeDisabled();
  await expect(page.getByRole("button", { name: /^Estrear/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Apagar o cenário" }).click();
  await expect(page.getByRole("button", { name: "Subir o cenário" })).toBeEnabled();
  expect(await page.evaluate(() => localStorage.getItem("mapa-estudos-v1") ?? "")).not.toContain("sem-conexoes");

  await page.evaluate(() => localStorage.setItem("mapa-estudos-plantao", JSON.stringify({ id: "sem-conexoes.leitura" })));
  await page.goto("/cenarios/plantao");
  await page.getByRole("button", { name: "Subir as máquinas" }).click();
  await expect(page.getByRole("button", { name: "Desistir e ver o que era" })).toBeVisible();
  expect(pedida).toBe("c");
  // trocadas pelas do roteiro: não valem para este plantão
  variante = undefined;
  await expect(page.getByText(/As máquinas no ar não são as deste plantão/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Acho que resolvi" })).toHaveCount(0);
  variante = "c";
  await page.getByRole("button", { name: "Desistir e ver o que era" }).click();
  await expect(page.getByRole("heading", { name: "Só leitura" })).toBeVisible();
  await expect(page.getByText(/O mesmo alerta tem outras causas/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Continuar pelo roteiro" })).toHaveCount(0);
  expect(await page.evaluate(() => { const p = JSON.parse(localStorage.getItem("mapa-estudos-v1")!); return [Object.keys(p.pla), p.hist.map((x: { id: string }) => x.id)]; })).toEqual([["sem-conexoes.leitura"], ["sem-conexoes"]]);
});
