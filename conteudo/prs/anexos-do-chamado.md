# Baixar os anexos do chamado

aulas: pentest-3, arquitetura-9, engenharia-10
minutos: 15
decisao: mudancas

Os clientes enviam anexos nos chamados, mas só conseguem vê-los pedindo ao suporte. Esta rota deixa baixar direto, e a tela abre PDFs e imagens em outra aba.

Cada empresa só acessa os próprios chamados, e há um teste com duas empresas. Os arquivos continuam no disco do servidor, com nome sorteado.

```diff src/anexos.ts
@@ -1,15 +1,23 @@
 import { randomUUID } from "node:crypto";
+import { createReadStream } from "node:fs";
 import { writeFile } from "node:fs/promises";
 import { join } from "node:path";
 import { sql } from "./banco.ts";
 
 const PASTA = process.env.PASTA_ANEXOS!;
 
 export type Anexo = { id: number; chamado_id: number; nome: string; tipo: string; arquivo: string };
 
 /** `nome` e `tipo` vêm do navegador de quem enviou. */
 export async function salvar(chamadoId: number, nome: string, tipo: string, conteudo: Buffer) {
   const arquivo = randomUUID();
   await writeFile(join(PASTA, arquivo), conteudo);
   await sql("INSERT INTO anexos (chamado_id, nome, tipo, arquivo) VALUES ($1, $2, $3, $4)", [chamadoId, nome, tipo, arquivo]);
 }
+
+export async function buscar(id: string): Promise<Anexo | undefined> {
+  const [anexo] = await sql<Anexo>("SELECT * FROM anexos WHERE id = $1", [id]);
+  return anexo;
+}
+
+export const abrir = (anexo: Anexo) => createReadStream(join(PASTA, anexo.arquivo));
```

```diff src/rotas.ts
@@ -1,11 +1,25 @@
 import { Router } from "express"; // versão 5
+import * as anexos from "./anexos.ts";
 import * as chamados from "./chamados.ts";
 import { exigirLogin } from "./sessao.ts";
 
 export const rotas = Router();
 
 rotas.get("/chamados/:id", exigirLogin, async (req, res) => {
   const chamado = await chamados.buscar(req.params.id, req.sessao.empresaId);
   if (!chamado) return res.sendStatus(404);
   res.json(chamado);
 });
+
+rotas.get("/chamados/:id/anexos/:anexo", exigirLogin, async (req, res) => {
+  // só quem é da empresa do chamado chega aos anexos
+  const dono = await chamados.buscar(req.params.id, req.sessao.empresaId);
+  if (!dono) return res.sendStatus(404);
+
+  const anexo = await anexos.buscar(req.params.anexo);
+  if (!anexo) return res.sendStatus(404);
+
+  res.setHeader("Content-Type", anexo.tipo);
+  res.setHeader("Content-Disposition", `inline; filename="${anexo.nome}"`);
+  anexos.abrir(anexo).pipe(res);
+});
```

```diff testes/anexos.test.ts
@@ -0,0 +1,17 @@
+import assert from "node:assert/strict";
+import { test } from "node:test";
+import { baixar, criarChamado, entrar } from "./apoio.ts";
+
+test("baixa o anexo do próprio chamado", async () => {
+  const ana = await entrar("empresa-a");
+  const { chamado, anexo } = await criarChamado("empresa-a", { nome: "nota.pdf", tipo: "application/pdf", conteudo: "conteúdo" });
+  const r = await baixar(ana, chamado, anexo);
+  assert.equal(r.status, 200);
+  assert.equal(await r.text(), "conteúdo");
+});
+
+test("outra empresa não baixa", async () => {
+  const bia = await entrar("empresa-b");
+  const { chamado, anexo } = await criarChamado("empresa-a", { nome: "nota.pdf", tipo: "application/pdf", conteudo: "conteúdo" });
+  assert.equal((await baixar(bia, chamado, anexo)).status, 404);
+});
```

## Achados

### impede: O anexo não precisa ser do chamado
> const anexo = await anexos.buscar(req.params.anexo);

A rota confere se o **chamado** é da empresa e depois busca o **anexo** só pelo número. Quem é da empresa B usa um chamado seu no endereço e troca o número do anexo: `/chamados/2/anexos/1` entrega o arquivo da empresa A. Os números são em sequência, então dá para baixar todos.

O teste com duas empresas passa porque usa o chamado da outra, e não o próprio.

**Saída:** `WHERE id = $1 AND chamado_id = $2`, e um teste com o chamado certo e o anexo de outro.

### impede: Um anexo pode ser uma página com script
> res.setHeader("Content-Type", anexo.tipo);

O tipo vem de quem enviou, e `inline` manda o navegador abrir. Um anexo `text/html` roda como página do nosso próprio endereço, com a sessão de quem clicou. Se for alguém do suporte, quem enviou passa a agir como o suporte.

**Saída:** só PDF e uma lista curta de imagens abrem na aba. SVG fica fora, porque também leva script. O resto sai com `attachment` e `application/octet-stream`, sempre com `X-Content-Type-Options: nosniff`. Servir os arquivos de outro domínio protege ainda mais.

### impede: Um arquivo que falta derruba o servidor
> anexos.abrir(anexo).pipe(res);

`pipe` não cuida do erro de quem lê. Se o arquivo sumiu do disco, o evento `error` fica sem tratamento, e o Node encerra o **processo inteiro**, com os pedidos de todos os clientes. O `async` da rota não ajuda: o erro chega depois que ela terminou.

**Saída:** `pipeline`, de `node:stream/promises`, com o erro tratado. Ele também fecha o arquivo quando o cliente desiste no meio, o que `pipe` não faz.

### sugestão: Alguns nomes de arquivo dão erro 500
> res.setHeader("Content-Disposition", `inline; filename="${anexo.nome}"`);

Um travessão ou um emoji no nome faz o `setHeader` lançar erro, e aquele anexo nunca abre. Aspas no nome também quebram o cabeçalho. `res.attachment(nome)` já monta tudo certo para o caso de baixar.

## Iscas

### Responder 404 quando o certo seria 403
> if (!dono) return res.sendStatus(404);

É de propósito, e a rota vizinha faz igual: um 403 confirmaria a outra empresa que aquele chamado existe.

### O caminho do arquivo vem do banco
> export const abrir = (anexo: Anexo) => createReadStream(join(PASTA, anexo.arquivo));

Parece um caminho que alguém poderia manipular com `../`. Mas `arquivo` é o `randomUUID()` que `salvar` gera: o nome enviado pela pessoa nunca chega ao disco.
