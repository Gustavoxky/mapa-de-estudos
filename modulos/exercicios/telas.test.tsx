// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { FiltroExercicios } from "@/modulos/exercicios/FiltroExercicios";
import { CHAVE } from "@/modulos/progresso/usar-progresso";

const botao = (name: string | RegExp) => screen.getByRole("button", { name });

describe("FiltroExercicios", () => {
  const exercicios = [
    { id: "x", nome: "Árvore", nivel: "fácil" as const, tema: "Grafos" },
    { id: "y", nome: "Moedas", nivel: "difícil" as const, tema: "Grafos" },
    { id: "z", nome: "Junções", nivel: "difícil" as const, tema: "SQL" },
  ];
  const nomes = () => screen.queryAllByRole("link").map((l) => l.textContent!.split(/[( ]/)[0]);
  beforeEach(() => sessionStorage.clear());
  it("combina os filtros, lembra deles e limpa", async () => {
    render(<FiltroExercicios exercicios={exercicios} />);
    await userEvent.click(botao("difícil"));
    expect(nomes()).toEqual(["Moedas", "Junções"]);
    await userEvent.selectOptions(screen.getByLabelText("Tema"), "SQL");
    expect(screen.getByRole("status").textContent).toBe("1 de 3 exercícios");
    cleanup();
    render(<FiltroExercicios exercicios={exercicios} />);
    expect(nomes()).toEqual(["Junções"]);
    await userEvent.click(botao("Limpar filtros"));
    await userEvent.type(screen.getByRole("searchbox"), "arvore");
    expect(nomes()).toEqual(["Árvore"]);
  });
  it("esconde os resolvidos sem mudar a contagem do tema", async () => {
    localStorage.setItem(CHAVE, JSON.stringify({ done: {}, cards: {}, ex: { x: { v: true, codigo: "", t: 1 } } }));
    render(<FiltroExercicios exercicios={exercicios} />);
    await userEvent.click(screen.getByLabelText("Só os que faltam"));
    expect(nomes()).toEqual(["Moedas", "Junções"]);
    expect(screen.getByText("1 de 2")).toBeTruthy();
  });
});
