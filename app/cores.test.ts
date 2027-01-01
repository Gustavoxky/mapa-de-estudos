import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const css = readFileSync("app/globals.css", "utf8");
const cor = (nome: string) => {
  const m = css.match(new RegExp(`--${nome}:\\s*(#[0-9a-f]{6})\\b`, "i"));
  if (!m) throw new Error(`cor --${nome} não definida`);
  return m[1]!;
};
const luz = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a: string, b: string) => {
  const [x, y] = [luz(cor(a)), luz(cor(b))];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const destaques = ["verde", "ciano", "lilas", "ambar", "rosa"];

it("o fundo é escuro", () => expect(luz(cor("fundo"))).toBeLessThan(0.02));

it.each([
  ...["texto", "suave", ...destaques].flatMap((c) => [[c, "fundo"], [c, "painel"], [c, "realce"]]),
  ...destaques.map((c) => ["fundo", c]),
  ...["texto", "cod-palavra", "cod-texto", "cod-numero", "cod-funcao", "cod-comentario"].map((c) => [c, "codigo"]),
])("--%s se lê sobre --%s", (frente, tras) => {
  expect(contraste(frente!, tras!)).toBeGreaterThanOrEqual(4.5);
});
