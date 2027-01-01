import { mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { pacoteDoNavegador } from "@/componentes/Baixar";
import { precisaGerar, precisaInstalar } from "../local/iniciar.mjs";

let pasta = "";
const por = (nome: string, texto: string, segundos: number) => {
  const f = join(pasta, nome);
  mkdirSync(join(f, ".."), { recursive: true });
  writeFileSync(f, texto);
  utimesSync(f, segundos, segundos);
};
beforeEach(() => { pasta = mkdtempSync(join(tmpdir(), "mapa-")); });
afterEach(() => rmSync(pasta, { recursive: true }));

it("instala quando falta ou quando as dependências mudaram (R5)", () => {
  por("package-lock.json", "", 100);
  expect(precisaInstalar(pasta)).toBe(true);
  por("node_modules/.package-lock.json", "", 200);
  expect(precisaInstalar(pasta)).toBe(false);
  por("package-lock.json", "", 300);
  expect(precisaInstalar(pasta)).toBe(true);
});
it("gera de novo só se algo mudou ou se outro build passou por cima (R5)", () => {
  por("lib/a/b.ts", "", 100);
  expect(precisaGerar(pasta)).toBe(true);
  por(".next/BUILD_ID", "x", 200);
  expect(precisaGerar(pasta)).toBe(true);
  por(".next/mapa-local", "x", 210);
  expect(precisaGerar(pasta)).toBe(false);
  por("lib/a/b.ts", "", 300);
  expect(precisaGerar(pasta)).toBe(true);
  por("lib/a/b.ts", "", 100);
  por(".next/BUILD_ID", "y", 220);
  expect(precisaGerar(pasta)).toBe(true);
});
it("os arquivos de início têm o fim de linha do seu sistema (R4)", () => {
  expect(readFileSync("iniciar.bat", "utf8").replace(/\r\n/g, "")).not.toContain("\n");
  for (const f of ["iniciar.sh", "iniciar.command", "cenarios/primario-caiu/maquina.sh"]) expect(readFileSync(f, "utf8")).not.toContain("\r");
});

it("escolhe o pacote pelo navegador, e nenhum no celular (002 R1, R8)", () => {
  const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)";
  expect(pacoteDoNavegador("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("windows-x64");
  expect(pacoteDoNavegador(mac)).toBe("macos-arm64");
  expect(pacoteDoNavegador("Mozilla/5.0 (X11; Linux x86_64)")).toBe("linux-x64");
  expect(pacoteDoNavegador("Mozilla/5.0 (X11; Linux aarch64)")).toBe("linux-arm64");
  expect(pacoteDoNavegador("Mozilla/5.0 (Linux; Android 16; Pixel 10) Mobile")).toBeNull();
  expect(pacoteDoNavegador(mac, 5)).toBeNull(); // iPad
});
