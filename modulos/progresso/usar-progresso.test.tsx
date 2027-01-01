// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { alternarAula, aulaFeita } from "@/modulos/progresso/progresso";
import { CHAVE, mudarProgresso, useProgresso } from "@/modulos/progresso/usar-progresso";

afterEach(() => vi.restoreAllMocks());
const concluir = (id: string) => mudarProgresso((p) => alternarAula(p, id, 1));

it("grava no navegador e avisa quem está usando", () => {
  const { result } = renderHook(useProgresso);
  act(() => concluir("a-1"));
  expect(aulaFeita(result.current!, "a-1")).toBe(true);
  expect(JSON.parse(localStorage.getItem(CHAVE)!).done["a-1"].v).toBe(true);
});

it("usa a mesma chave do site antigo", () => expect(CHAVE).toBe("mapa-estudos-v1"));

it("não apaga o que outra aba gravou", () => {
  const { result } = renderHook(useProgresso);
  act(() => concluir("a-1"));
  localStorage.setItem(CHAVE, JSON.stringify({ done: { "a-1": { v: true, t: 1 }, "b-1": { v: true, t: 2 } }, cards: {} }));
  act(() => concluir("c-1"));
  expect(Object.keys(result.current!.done)).toEqual(["a-1", "b-1", "c-1"]);
});

it("atualiza quando outra aba muda", () => {
  const { result } = renderHook(useProgresso);
  act(() => {
    localStorage.setItem(CHAVE, JSON.stringify({ done: { x: { v: true, t: 1 } }, cards: {} }));
    window.dispatchEvent(new StorageEvent("storage", { key: CHAVE }));
  });
  expect(aulaFeita(result.current!, "x")).toBe(true);
});

it("não conhece o progresso no servidor", () => {
  const Mostra = () => <i>{useProgresso() === null ? "ainda não" : "sim"}</i>;
  expect(renderToString(<Mostra />)).toContain("ainda não");
});

it("continua funcionando na página se o navegador recusar gravar", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("cheio"); });
  const { result } = renderHook(useProgresso);
  act(() => concluir("a-1"));
  act(() => concluir("a-2"));
  expect(aulaFeita(result.current!, "a-1") && aulaFeita(result.current!, "a-2")).toBe(true);
});
