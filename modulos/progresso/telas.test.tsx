// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { BotaoConcluir } from "@/modulos/progresso/BotaoConcluir";
import { Revisao } from "@/modulos/progresso/Revisao";
import { CHAVE } from "@/modulos/progresso/usar-progresso";

const aulas = [{ id: "a-1", nome: "Filas", cartoes: 2 }, { id: "a-2", nome: "Travas", cartoes: 1 }];
const cartoes = [1, 2].map((n) => ({ id: `a-1-${n}`, pergunta: `P${n}?`, resposta: `R${n}.`, aula: { ...aulas[0]!, cor: "ambar" as const } }));
const salvar = (done: string[]) =>
  localStorage.setItem(CHAVE, JSON.stringify({ done: Object.fromEntries(done.map((d) => [d, { v: true, t: 1 }])), cards: {} }));
const botao = (name: string | RegExp) => screen.getByRole("button", { name });

describe("BotaoConcluir", () => {
  it("alterna e grava", async () => {
    render(<BotaoConcluir aula="a-1" />);
    await userEvent.click(botao(/^Concluir/));
    expect(JSON.parse(localStorage.getItem(CHAVE)!).done["a-1"].v).toBe(true);
    await userEvent.click(botao("Desmarcar conclusão"));
    expect(botao(/^Concluir/)).toBeTruthy();
  });
});

describe("Revisao", () => {
  it("só mostra a resposta quando pedida, e avança", async () => {
    salvar(["a-1"]);
    render(<Revisao cartoes={cartoes} />);
    expect(screen.getByText(/2 cartões para hoje/)).toBeTruthy();
    expect(screen.queryByText("R1.")).toBeNull();
    await userEvent.click(botao("Ver resposta"));
    expect(screen.getByText("R1.")).toBeTruthy();
    await userEvent.click(botao("Acertei"));
    expect(screen.getByText(/1 cartão para hoje/)).toBeTruthy();
    expect(screen.queryByText("R2.")).toBeNull();
    await userEvent.click(botao("Ver resposta"));
    await userEvent.click(botao("Errei"));
    expect(screen.getByText("Nada para revisar agora")).toBeTruthy();
    const { cards } = JSON.parse(localStorage.getItem(CHAVE)!);
    expect([cards["a-1-1"].b, cards["a-1-2"].b]).toEqual([1, 0]);
  });
  it("funciona só com o teclado", async () => {
    salvar(["a-1"]);
    render(<Revisao cartoes={cartoes} />);
    botao("Ver resposta").focus();
    await userEvent.keyboard("{Enter}");
    expect(document.activeElement).toBe(botao("Acertei"));
    await userEvent.keyboard("{Enter}");
    expect(document.activeElement).toBe(botao("Ver resposta"));
  });
  it("responde pelas teclas 1 e 2 só depois de ver a resposta", async () => {
    salvar(["a-1"]);
    render(<Revisao cartoes={cartoes} />);
    await userEvent.keyboard("2");
    expect(screen.getByText(/2 cartões para hoje/)).toBeTruthy();
    await userEvent.keyboard(" ");
    expect(screen.getByText("volta em 10 min")).toBeTruthy();
    expect(screen.getByText("volta em 1 dia")).toBeTruthy();
    await userEvent.keyboard("2");
    expect(JSON.parse(localStorage.getItem(CHAVE)!).cards["a-1-1"].b).toBe(1);
  });
  it("permite começar com todos os cartões", async () => {
    render(<Revisao cartoes={cartoes} />);
    await userEvent.click(botao("Revisar todos os cartões"));
    expect(screen.getByText("P1?")).toBeTruthy();
  });
});
