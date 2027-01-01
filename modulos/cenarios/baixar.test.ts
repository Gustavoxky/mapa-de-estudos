import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { pacoteDoNavegador } from "@/modulos/cenarios/Baixar";

it("escolhe o pacote pelo navegador, e nenhum no celular (002 R1, R8)", () => {
  const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)";
  expect(pacoteDoNavegador("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("windows-x64");
  expect(pacoteDoNavegador(mac)).toBe("macos-arm64");
  expect(pacoteDoNavegador("Mozilla/5.0 (X11; Linux x86_64)")).toBe("linux-x64");
  expect(pacoteDoNavegador("Mozilla/5.0 (X11; Linux aarch64)")).toBe("linux-arm64");
  expect(pacoteDoNavegador("Mozilla/5.0 (Linux; Android 16; Pixel 10) Mobile")).toBeNull();
  expect(pacoteDoNavegador(mac, 5)).toBeNull(); // iPad
});

it("os scripts têm o fim de linha do sistema que os lê", () => {
  expect(readFileSync("public/instalar.ps1", "utf8").replace(/\r\n/g, "")).not.toContain("\n");
  for (const f of ["public/instalar.sh", "modulos/cenarios/ambientes/primario-caiu/maquina.sh"]) expect(readFileSync(f, "utf8")).not.toContain("\r");
});
