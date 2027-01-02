import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

/** De quais módulos cada um pode depender. A ordem impede ciclos: um módulo só usa os que vêm antes. app/ usa todos. */
const PODE: Record<string, string[]> = {
  comum: [],
  aulas: ["comum"],
  progresso: ["comum", "aulas"],
  cenarios: ["comum", "aulas", "progresso"],
  sandbox: ["comum", "aulas"],
  exercicios: ["comum", "aulas", "progresso", "sandbox"],
  prs: ["comum", "aulas", "progresso"],
  navegacao: ["comum", "aulas", "progresso"],
};
const arquivos = ["app", "modulos"].flatMap((pasta) => readdirSync(pasta, { recursive: true, encoding: "utf8" }).map((f) => `${pasta}/${f.replaceAll("\\", "/")}`))
  .filter((f) => /\.tsx?$/.test(f) && f !== "modulos/fronteiras.test.ts");
const usos = arquivos.flatMap((de) => [...readFileSync(de, "utf8").matchAll(/^(import type )?.*"@\/modulos\/([^"]+)"/gm)]
  .map((m) => ({ de, soTipo: !!m[1], para: m[2]!, modulo: m[2]!.split("/")[0]! })));
const dizer = (lista: typeof usos) => lista.map((u) => `${u.de} usa ${u.para}`);

it("todo módulo está na lista e só depende dos que vêm antes", () => {
  const nomes = Object.keys(PODE);
  expect(readdirSync("modulos", { withFileTypes: true }).filter((f) => f.isDirectory()).map((f) => f.name).sort()).toEqual([...nomes].sort());
  for (const [nome, lista] of Object.entries(PODE)) for (const outro of lista) expect(nomes.slice(0, nomes.indexOf(nome))).toContain(outro);
});

it("nenhum módulo usa outro fora do permitido", () => {
  expect(usos.length).toBeGreaterThan(80);
  expect(dizer(usos.filter(({ de, modulo }) => {
    const dono = de.startsWith("modulos/") && !/\.test\.tsx?$/.test(de) && de.split("/")[1]!;
    return dono && dono !== modulo && !PODE[dono]!.includes(modulo);
  }))).toEqual([]);
});

it("só a rota local chama o código que controla o Docker; as telas usam dele apenas os tipos", () => {
  expect(dizer(usos.filter((u) => u.para.startsWith("cenarios/servidor/") && !u.soTipo
    && !u.de.startsWith("modulos/cenarios/servidor/") && u.de !== "app/api/local/[...caminho]/route.local.ts"))).toEqual([]);
});

it("não há importação por caminho relativo, que escaparia destas regras", () => {
  expect(arquivos.filter((f) => /^(import|export) .*"\.\.?\/(?!globals\.css)/m.test(readFileSync(f, "utf8")))).toEqual([]);
});
