import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { atual, esquecer, maisNova, nova } from "@/modulos/cenarios/servidor/versao";

const HORA = 3_600_000, buscar = vi.fn();
const para = (location: string | null) => buscar.mockImplementation(async () => new Response(null, { status: 302, ...(location && { headers: { location } }) }));
beforeEach(() => { esquecer(); buscar.mockReset(); vi.stubGlobal("fetch", buscar); });
afterEach(() => vi.unstubAllGlobals());

it("compara versões como números, e não como texto", () => {
  expect([["1.4.0", "1.4.1"], ["1.4.0", "1.10.0"], ["1.9.9", "2.0.0"]].map(([a, b]) => maisNova(a!, b!))).toEqual([true, true, true]);
  expect([["1.4.0", "1.4.0"], ["1.10.0", "1.9.0"], ["2.0.0", "1.9.9"], ["1.4.0", "x"], ["1.4.0", "1.5"]].map(([a, b]) => maisNova(a!, b!))).toEqual([false, false, false, false, false]);
});

it("acha a última pelo redirecionamento e pergunta uma vez a cada 12 horas", async () => {
  para("https://github.com/Gustavoxky/mapa-de-estudos/releases/tag/v99.0.0");
  expect(await Promise.all([nova(0), nova(1)])).toEqual(["99.0.0", "99.0.0"]);
  await nova(12 * HORA - 1);
  expect(buscar).toHaveBeenCalledTimes(1);
  await nova(12 * HORA);
  expect(buscar).toHaveBeenCalledTimes(2);
  // só o endereço público, sem dizer quem pergunta nem qual versão usa
  const [endereco, opcoes] = buscar.mock.calls[0]!;
  expect(endereco).toBe("https://github.com/Gustavoxky/mapa-de-estudos/releases/latest");
  expect(opcoes).toMatchObject({ method: "HEAD", redirect: "manual", headers: { "user-agent": "mapa-de-estudos" } });
  expect(JSON.stringify(opcoes)).not.toContain(atual);
});

it("não avisa da mesma versão, e uma falha só vale por uma hora", async () => {
  para(`https://github.com/Gustavoxky/mapa-de-estudos/releases/tag/v${atual}`);
  expect(await nova(0)).toBeNull();
  esquecer();
  buscar.mockRejectedValueOnce(new Error("sem internet"));
  expect(await nova(0)).toBeNull();
  para("https://mal.example/<b>");
  expect(await nova(HORA)).toBeNull();
  para("https://github.com/Gustavoxky/mapa-de-estudos/releases/tag/v99.0.0");
  expect(await nova(2 * HORA)).toBe("99.0.0");
});
