import { expect, test as base } from "@playwright/test";

/** Todo teste falha se a página registrar um erro, inclusive de hidratação. */
const test = base.extend<{ semErros: void }>({
  semErros: [async ({ page }, use) => {
    const erros: string[] = [];
    page.on("pageerror", (e) => erros.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("404")) erros.push(m.text()); });
    await use();
    expect(erros).toEqual([]);
  }, { auto: true }],
});

test("do mapa à revisão, com o progresso guardado", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Pentest/ }).click();
  await page.locator(".folha").first().click();
  await expect(page).toHaveURL(/\/aulas\/pentest-1$/);
  await page.getByRole("button", { name: /^Concluir/ }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Desmarcar conclusão" })).toBeVisible();

  await page.getByRole("link", { name: "Revisão" }).click();
  await expect(page.getByText(/^2 cartões para hoje/)).toBeVisible();
  await page.getByRole("button", { name: "Ver resposta" }).click();
  await page.getByRole("button", { name: "Acertei" }).click();
  await expect(page.getByText(/^1 cartão para hoje/)).toBeVisible();

  await page.getByRole("link", { name: "Mapa", exact: true }).click();
  await expect(page.getByRole("button", { name: /^Pentest/ })).toContainText("1 de 8 aulas");
});

test("busca sem acento, abre a aula e volta", async ({ page }) => {
  await page.goto("/plano");
  await page.getByRole("searchbox").pressSequentially("monolito modular", { delay: 20 });
  await expect(page).toHaveURL("/busca?q=monolito%20modular");
  await page.locator(".folha").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Monólito modular na prática");
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await page.goBack();
  await expect(page.locator(".folha").first()).toContainText("Monólito modular na prática");
  await expect(page.getByRole("searchbox")).toHaveValue("monolito modular");
  await page.goBack();
  await expect(page).toHaveURL("/plano");
});

test("abre um endereço de busca direto", async ({ page }) => {
  await page.goto("/busca?q=raft");
  await expect(page.getByRole("heading", { name: /resultados?$/ })).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveValue("raft");
});

test("a aula é legível sem JavaScript", async ({ browser, baseURL }) => {
  const contexto = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await contexto.newPage();
  await page.goto("/aulas/engenharia-9");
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
  const h = (await request.get("/")).headers();
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("o mapa liga o tema aberto às aulas no computador", async ({ page }, info) => {
  await page.goto("/");
  const linhas = page.locator(".mapa path.on");
  if (info.project.name === "celular") {
    await expect(page.locator(".mapa > svg")).toBeHidden();
    const tema = await page.locator(".tema.on").boundingBox(), folha = await page.locator(".folha").first().boundingBox();
    expect(folha!.y).toBeGreaterThan(tema!.y);
  } else {
    await expect(linhas).toHaveCount(1 + (await page.locator(".folha").count()));
  }
});

for (const parte of [0, 1, 2]) {
  test(`nenhuma página estoura a largura (${parte + 1} de 3)`, async ({ page, request }) => {
    const aulas: { id: string }[] = await (await request.get("/busca.json")).json();
    const fixas = parte ? [] : ["/", "/revisao", "/plano", "/trilhas/arquitetura", "/busca?q=dados"];
    const largas = [];
    for (const url of [...fixas, ...aulas.filter((_, i) => i % 3 === parte).map((a) => `/aulas/${a.id}`)]) {
      await page.goto(url, { waitUntil: "domcontentloaded" });
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) largas.push(url);
    }
    expect(largas).toEqual([]);
  });
}
