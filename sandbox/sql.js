import { PGlite } from "./motores/postgres/index.js";

const LINHAS = 200;
const [banco, base] = [PGlite.create(), fetch(new URL("./base.sql", import.meta.url)).then((r) => r.text())];
let fila = Promise.all([banco, base]).then(() => postMessage({ tipo: "pronto" }));

/** Separa nos ";" que estão fora de textos, comentários e blocos $$. */
function comandos(sql) {
  const partes = [];
  let inicio = 0;
  for (const m of sql.matchAll(/'(?:''|[^'])*'|"[^"]*"|--.*|\/\*[\s\S]*?\*\/|\$(\w*)\$[\s\S]*?\$\1\$|;/g)) {
    if (m[0] === ";") { partes.push(sql.slice(inicio, m.index)); inicio = m.index + 1; }
  }
  partes.push(sql.slice(inicio));
  return partes.map((p) => p.replace(/^(\s|--.*|\/\*[\s\S]*?\*\/)+/, "").trim()).filter(Boolean);
}

const celula = (v) => v === null ? "NULL" : typeof v === "object" ? JSON.stringify(v) : String(v);

function tabela({ fields, rows }) {
  const linhas = [fields.map((f) => f.name), ...rows.slice(0, LINHAS).map((l) => l.map(celula))];
  const largura = fields.map((_, i) => Math.max(...linhas.map((l) => l[i].length)));
  const [topo, ...resto] = linhas.map((l) => l.map((c, i) => c.padEnd(largura[i])).join(" | ").trimEnd());
  const total = rows.length === 1 ? "(1 linha)" : `(${rows.length} linhas${rows.length > LINHAS ? `, mostrando ${LINHAS}` : ""})`;
  return [topo, largura.map((n) => "-".repeat(n)).join("-+-"), ...resto, total, ""].join("\n") + "\n";
}

// Datas como o banco as escreve, e não no formato do JavaScript.
const parsers = Object.fromEntries([1082, 1083, 1114, 1184, 1186, 20, 1700].map((tipo) => [tipo, (v) => v]));

/** Cada execução começa do mesmo banco, com um papel comum: superusuários ignoram as políticas por linha. */
async function recomecar(db) {
  await db.exec("ROLLBACK");
  await db.exec("DISCARD ALL"); // não aceita companhia; também devolve o papel original
  await db.exec(`DROP SCHEMA public CASCADE; DROP ROLE IF EXISTS aplicacao;
    CREATE ROLE aplicacao; CREATE SCHEMA public AUTHORIZATION aplicacao; SET ROLE aplicacao; SET TIME ZONE 'America/Sao_Paulo';`);
  await db.exec(await base);
}

async function executar({ id, codigo }) {
  const db = await banco;
  const escrever = (texto) => postMessage({ tipo: "saida", id, texto });
  try {
    await recomecar(db);
    for (const comando of comandos(codigo)) {
      const [r] = await db.exec(comando, { rowMode: "array", parsers });
      const verbo = /^\w+/.exec(comando)?.[0].toUpperCase() ?? "";
      if (r?.fields.length) escrever(tabela(r));
      else if (/^(INSERT|UPDATE|DELETE|MERGE)$/.test(verbo)) escrever(`${verbo}: ${r.affectedRows} ${r.affectedRows === 1 ? "linha" : "linhas"}\n`);
      else escrever(`${verbo}: ok\n`);
    }
    postMessage({ tipo: "fim", id, ok: true });
  } catch (e) {
    escrever(["ERRO: " + e.message, e.detail, e.hint].filter(Boolean).join("\n") + "\n");
    postMessage({ tipo: "fim", id, ok: false });
  }
}

onmessage = ({ data }) => { fila = fila.then(() => executar(data)); };
