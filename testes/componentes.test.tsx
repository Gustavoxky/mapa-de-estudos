// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BotaoConcluir } from "@/componentes/BotaoConcluir";
import { CampoBusca } from "@/componentes/CampoBusca";
import { ListaAulas } from "@/componentes/ListaAulas";
import { Mapa } from "@/componentes/Mapa";
import { Resultados } from "@/componentes/Resultados";
import { Revisao } from "@/componentes/Revisao";
import { CHAVE } from "@/lib/usar-progresso";

const nav = vi.hoisted(() => ({ caminho: "/", busca: "", push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.caminho,
  useRouter: () => nav,
  useSearchParams: () => new URLSearchParams(nav.busca),
}));

const aulas = [{ id: "a-1", nome: "Filas" }, { id: "a-2", nome: "Travas" }];
const trilhas = [
  { id: "a", nome: "Trilha A", grupo: "G1", temProjeto: true, aulas },
  { id: "b", nome: "Trilha B", grupo: "G2", temProjeto: false, aulas: [{ id: "b-1", nome: "Grafos" }] },
];
const cartoes = [1, 2].map((n) => ({ id: `a-1-${n}`, pergunta: `P${n}?`, resposta: `R${n}.`, aula: aulas[0]! }));
const salvar = (done: string[]) =>
  localStorage.setItem(CHAVE, JSON.stringify({ done: Object.fromEntries(done.map((d) => [d, { v: true, t: 1 }])), cards: {} }));
const botao = (name: string | RegExp) => screen.getByRole("button", { name });

beforeEach(() => { nav.caminho = "/"; nav.busca = ""; nav.push.mockClear(); nav.replace.mockClear(); });

describe("BotaoConcluir", () => {
  it("alterna e grava", async () => {
    render(<BotaoConcluir aula="a-1" />);
    await userEvent.click(botao(/^Concluir/));
    expect(JSON.parse(localStorage.getItem(CHAVE)!).done["a-1"].v).toBe(true);
    await userEvent.click(botao("Desmarcar conclusão"));
    expect(botao(/^Concluir/)).toBeTruthy();
  });
});

describe("ListaAulas", () => {
  it("liga para as aulas e marca as concluídas", () => {
    salvar(["a-2"]);
    render(<ListaAulas aulas={aulas} />);
    expect(screen.getByRole("link", { name: "Filas" }).getAttribute("href")).toBe("/aulas/a-1");
    expect(screen.getByRole("link", { name: /Travas.*concluída/ })).toBeTruthy();
  });
});

describe("Mapa", () => {
  it("abre a primeira trilha e troca ao tocar em outra", async () => {
    render(<Mapa trilhas={trilhas} />);
    expect(botao(/Trilha A/).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "Projeto da trilha" }).getAttribute("href")).toBe("/trilhas/a");
    await userEvent.click(botao(/Trilha B/));
    expect(botao(/Trilha A/).getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByRole("link", { name: "Grafos" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Filas" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Projeto da trilha" })).toBeNull();
  });
  it("conta as aulas concluídas", () => {
    salvar(["a-1"]);
    render(<Mapa trilhas={trilhas} />);
    expect(within(botao(/Trilha A/)).getByText("1 de 2 aulas")).toBeTruthy();
    expect(within(botao(/Trilha B/)).getByText("0 de 1 aulas")).toBeTruthy();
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
  it("permite começar com todos os cartões", async () => {
    render(<Revisao cartoes={cartoes} />);
    await userEvent.click(botao("Revisar todos os cartões"));
    expect(screen.getByText("P1?")).toBeTruthy();
  });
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
    expect(nav.replace).toHaveBeenLastCalledWith("/busca?q=fi%26l");
  });
  it("limpa o campo ao sair da busca", async () => {
    nav.caminho = "/busca"; nav.busca = "q=filas";
    const { rerender } = render(<CampoBusca />);
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("filas");
    nav.caminho = "/aulas/a-1"; nav.busca = ""; rerender(<CampoBusca />);
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("");
  });
  it("cria uma só entrada no histórico, mesmo se a página demorar a trocar", async () => {
    render(<CampoBusca />);
    await userEvent.type(screen.getByRole("searchbox"), "filas");
    expect(nav.push).toHaveBeenCalledTimes(1);
    expect(nav.replace).toHaveBeenLastCalledWith("/busca?q=filas");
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
