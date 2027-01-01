// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CampoBusca } from "@/modulos/navegacao/CampoBusca";
import { ListaAulas } from "@/modulos/navegacao/ListaAulas";
import { Mapa } from "@/modulos/navegacao/Mapa";
import { Menu, itemDoMenu } from "@/modulos/navegacao/Menu";
import { Retomar } from "@/modulos/navegacao/Retomar";
import { Resultados } from "@/modulos/navegacao/Resultados";
import { CHAVE } from "@/modulos/progresso/usar-progresso";

const nav = vi.hoisted(() => ({ caminho: "/", busca: "", push: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.caminho,
  useRouter: () => nav,
  useSearchParams: () => new URLSearchParams(nav.busca),
}));

const aulas = [{ id: "a-1", nome: "Filas", cartoes: 2 }, { id: "a-2", nome: "Travas", cartoes: 1 }];
const trilhas = [
  { id: "a", nome: "Trilha A", grupo: "G1", cor: "verde" as const, projeto: "Construa algo.", aulas },
  { id: "b", nome: "Trilha B", grupo: "G2", cor: "ciano" as const, projeto: "", aulas: [{ id: "b-1", nome: "Grafos", cartoes: 1 }] },
];
const totais = { exercicios: 9, cenarios: 30, plantao: 11 };
const salvar = (done: string[]) =>
  localStorage.setItem(CHAVE, JSON.stringify({ done: Object.fromEntries(done.map((d) => [d, { v: true, t: 1 }])), cards: {} }));
const botao = (name: string | RegExp) => screen.getByRole("button", { name });

beforeEach(() => { nav.caminho = "/"; nav.busca = ""; nav.push.mockClear(); });

describe("ListaAulas", () => {
  it("liga para as aulas e marca as concluídas", () => {
    salvar(["a-2"]);
    render(<ListaAulas aulas={aulas} />);
    expect(screen.getByRole("link", { name: "Filas" }).getAttribute("href")).toBe("/aulas/a-1");
    expect(screen.getByRole("link", { name: /Travas.*concluída/ })).toBeTruthy();
  });
});

describe("ListaAulas, próxima aula", () => {
  it("destaca a primeira que falta", () => {
    salvar(["a-1"]);
    render(<ListaAulas aulas={aulas} />);
    expect(screen.getByRole("link", { name: "Travas" }).getAttribute("aria-current")).toBe("step");
    expect(screen.getByRole("link", { name: /Filas/ }).getAttribute("aria-current")).toBeNull();
  });
});

describe("Menu", () => {
  it("conta os cartões vencidos só quando há", () => {
    render(<Menu cartoes={{ a: [2, 1] }} />);
    expect(screen.getByRole("link", { name: "Revisão" })).toBeTruthy();
    cleanup();
    salvar(["a-1"]);
    render(<Menu cartoes={{ a: [2, 1] }} />);
    expect(screen.getByRole("link", { name: /Revisão.*para revisar:\s*2/ })).toBeTruthy();
  });
});

describe("Mapa", () => {
  it("abre a primeira trilha e troca ao tocar em outra", async () => {
    render(<Mapa trilhas={trilhas} />);
    expect(botao(/Trilha A/).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Construa algo.")).toBeTruthy();
    await userEvent.click(botao(/Trilha B/));
    expect(botao(/Trilha A/).getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByRole("link", { name: "Grafos" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Filas" })).toBeNull();
    expect(screen.queryByText("Projeto da trilha")).toBeNull();
  });
  it("conta as aulas concluídas", () => {
    salvar(["a-1"]);
    render(<Mapa trilhas={trilhas} />);
    expect(within(botao(/Trilha A/)).getByText("1 de 2 aulas")).toBeTruthy();
    expect(within(botao(/Trilha B/)).getByText("0 de 1 aulas")).toBeTruthy();
  });
});

describe("Mapa aberto na trilha em andamento", () => {
  it("abre a trilha da próxima aula", () => {
    localStorage.setItem(CHAVE, JSON.stringify({ done: { "a-1": { v: true, t: 1 }, "a-2": { v: true, t: 2 } }, cards: {} }));
    render(<Mapa trilhas={trilhas} />);
    expect(botao(/Trilha B/).getAttribute("aria-expanded")).toBe("true");
  });
});

describe("Retomar", () => {
  it("convida a começar e não fala de revisão sem cartões", () => {
    render(<Retomar trilhas={trilhas} totais={totais} />);
    expect(screen.getByRole("link", { name: /Comece por aqui.*Filas/ }).getAttribute("href")).toBe("/aulas/a-1");
    expect(screen.queryByRole("link", { name: /revisar/ })).toBeNull();
  });
  it("aponta a próxima aula e quantos cartões venceram", () => {
    salvar(["a-1"]);
    render(<Retomar trilhas={trilhas} totais={totais} />);
    expect(screen.getByRole("link", { name: /Continue.*Travas/ }).getAttribute("href")).toBe("/aulas/a-2");
    expect(screen.getByRole("link", { name: /2 cartões para revisar/ }).getAttribute("href")).toBe("/revisao");
    expect(screen.getByRole("link", { name: "Aulas 1 de 3" })).toBeTruthy();
  });
});

it("o início e o menu contam os cenários para refazer junto com os cartões", () => {
  const cen = { x: { v: true, n: 3, t: 1 }, y: { v: true, n: 3, t: 1, rev: { b: 1, due: Date.now() + 1e9, t: 1 } } };
  localStorage.setItem(CHAVE, JSON.stringify({ done: {}, cards: {}, cen }));
  render(<><Menu cartoes={{ a: [2, 1] }} /><Retomar trilhas={trilhas} totais={totais} /></>);
  expect(screen.getByRole("link", { name: "1 cenário para refazer" }).getAttribute("href")).toBe("/revisao");
  expect(screen.getByRole("link", { name: /Revisão.*para revisar:\s*1/ })).toBeTruthy();
  cleanup();
  localStorage.setItem(CHAVE, JSON.stringify({ done: { "a-1": { v: true, t: 1 } }, cards: {}, cen }));
  render(<Retomar trilhas={trilhas} totais={totais} />);
  expect(screen.getByRole("link", { name: "2 cartões para revisar e 1 cenário para refazer" })).toBeTruthy();
});

it("o menu marca o item mais específico, e as aulas ficam no início", () => {
  expect(["/", "/aulas/a-1", "/trilhas/a", "/cenarios", "/cenarios/tempestade", "/cenarios/plantao", "/exercicios/x", "/busca"].map(itemDoMenu))
    .toEqual(["/", "/", "/", "/cenarios", "/cenarios", "/cenarios/plantao", "/exercicios", undefined]);
});

it("o início conta aulas, exercícios, cenários e plantões", () => {
  localStorage.setItem(CHAVE, JSON.stringify({ done: {}, cards: {}, cen: { x: { v: true, n: 3, t: 1 }, y: { v: false, n: 1, t: 1 } } }));
  render(<Retomar trilhas={trilhas} totais={totais} />);
  expect(["Aulas 0 de 3", "Exercícios 0 de 9", "Cenários 1 de 30", "Plantões 0 de 11"].map((name) => !!screen.queryByRole("link", { name }))).toEqual([true, true, true, true]);
});

describe("busca", () => {
  it("abre a página de busca ao digitar e depois só atualiza o endereço", async () => {
    const { rerender } = render(<CampoBusca />);
    const campo = screen.getByRole("searchbox");
    await userEvent.type(campo, "f");
    expect(nav.push).not.toHaveBeenCalled();
    await userEvent.type(campo, "i&");
    expect(nav.push).toHaveBeenCalledWith("/busca?q=fi");
    nav.caminho = "/busca"; nav.busca = "q=fi%26"; rerender(<CampoBusca />);
    await userEvent.type(campo, "l");
    expect(location.search).toBe("?q=fi%26l");
    expect(nav.push).toHaveBeenCalledTimes(1);
  });
  it("a tecla / leva ao campo, mas não quando se escreve nele", async () => {
    render(<CampoBusca />);
    await userEvent.keyboard("/");
    const campo = screen.getByRole("searchbox") as HTMLInputElement;
    expect(document.activeElement).toBe(campo);
    expect(campo.value).toBe("");
    await userEvent.keyboard("/");
    expect(campo.value).toBe("/");
  });
  it("limpa o campo ao sair da busca", async () => {
    nav.caminho = "/busca"; nav.busca = "q=filas";
    const { rerender } = render(<CampoBusca />);
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("filas");
    nav.caminho = "/aulas/a-1"; nav.busca = ""; rerender(<CampoBusca />);
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("");
  });
  it("cria uma só entrada no histórico, mesmo se a página demorar a trocar", async () => {
    const { rerender } = render(<CampoBusca />);
    await userEvent.type(screen.getByRole("searchbox"), "filas");
    expect(nav.push).toHaveBeenCalledTimes(1);
    nav.caminho = "/busca"; nav.busca = "q=fi"; rerender(<CampoBusca />);
    expect(location.search).toBe("?q=filas"); // as letras digitadas durante a espera
  });
  it("recupera o texto ao voltar para a busca, sem atropelar quem digita", async () => {
    nav.caminho = "/aulas/a-1";
    const { rerender } = render(<CampoBusca />);
    const campo = screen.getByRole("searchbox") as HTMLInputElement;
    nav.caminho = "/busca"; nav.busca = "q=filas"; rerender(<CampoBusca />);
    expect(campo.value).toBe("filas");
    nav.caminho = "/plano"; nav.busca = ""; rerender(<CampoBusca />);
    await userEvent.type(campo, "travas");
    nav.caminho = "/busca"; nav.busca = "q=tr"; rerender(<CampoBusca />);
    expect(campo.value).toBe("travas");
  });
  it("mostra os resultados e avisa se o índice não carregar", async () => {
    nav.busca = "q=filas";
    const doc = { id: "a-1", nome: "Filas", trilha: "Trilha A", texto: "" };
    const falha = render(<Resultados carregar={() => Promise.reject(new Error())} />);
    expect(await screen.findByRole("alert")).toBeTruthy();
    falha.unmount();
    render(<Resultados carregar={() => Promise.resolve([doc])} />);
    expect(await screen.findByText("1 resultado")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Filas/ }).getAttribute("href")).toBe("/aulas/a-1");
  });
});
