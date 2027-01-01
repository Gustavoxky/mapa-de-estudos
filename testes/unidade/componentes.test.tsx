// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BotaoConcluir } from "@/componentes/progresso/BotaoConcluir";
import { CampoBusca } from "@/componentes/navegacao/CampoBusca";
import { FiltroExercicios } from "@/componentes/exercicios/FiltroExercicios";
import { ListaAulas } from "@/componentes/mapa/ListaAulas";
import { Mapa } from "@/componentes/mapa/Mapa";
import { Menu } from "@/componentes/navegacao/Menu";
import { Ouvir } from "@/componentes/aula/Ouvir";
import { Retomar } from "@/componentes/progresso/Retomar";
import { Resultados } from "@/componentes/navegacao/Resultados";
import { Revisao } from "@/componentes/progresso/Revisao";
import { CHAVE } from "@/lib/usar-progresso";

const nav = vi.hoisted(() => ({ caminho: "/", busca: "", push: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.caminho,
  useRouter: () => nav,
  useSearchParams: () => new URLSearchParams(nav.busca),
}));

const aulas = [{ id: "a-1", nome: "Filas", cartoes: 2 }, { id: "a-2", nome: "Travas", cartoes: 1 }];
const trilhas = [
  { id: "a", nome: "Trilha A", grupo: "G1", cor: "ambar" as const, projeto: "Construa algo.", aulas },
  { id: "b", nome: "Trilha B", grupo: "G2", cor: "menta" as const, projeto: "", aulas: [{ id: "b-1", nome: "Grafos", cartoes: 1 }] },
];
const cartoes = [1, 2].map((n) => ({ id: `a-1-${n}`, pergunta: `P${n}?`, resposta: `R${n}.`, aula: { ...aulas[0]!, cor: "ambar" as const } }));
const salvar = (done: string[]) =>
  localStorage.setItem(CHAVE, JSON.stringify({ done: Object.fromEntries(done.map((d) => [d, { v: true, t: 1 }])), cards: {} }));
const botao = (name: string | RegExp) => screen.getByRole("button", { name });

beforeEach(() => { nav.caminho = "/"; nav.busca = ""; nav.push.mockClear(); });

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
    render(<Retomar trilhas={trilhas} />);
    expect(screen.getByRole("link", { name: /Comece por aqui.*Filas/ }).getAttribute("href")).toBe("/aulas/a-1");
    expect(screen.queryByRole("link", { name: /revisar/ })).toBeNull();
  });
  it("aponta a próxima aula e quantos cartões venceram", () => {
    salvar(["a-1"]);
    render(<Retomar trilhas={trilhas} />);
    expect(screen.getByRole("link", { name: /Continue.*Travas/ }).getAttribute("href")).toBe("/aulas/a-2");
    expect(screen.getByRole("link", { name: /2 cartões para revisar/ }).getAttribute("href")).toBe("/revisao");
    expect(screen.getByText("1 de 3 aulas concluídas")).toBeTruthy();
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

describe("Ouvir", () => {
  const audio = { versao: "v1", duracao: 200, capitulos: [{ secao: "um", inicio: 20 }, { secao: "dois", inicio: 90 }, { secao: "sumiu", inicio: 150 }] };
  const secoes = [{ id: "um", nome: "Um" }, { id: "dois", nome: "Dois" }];
  const guardado = () => JSON.parse(localStorage.getItem("mapa-estudos-audio")!);
  const montar = (id = "a-1") => {
    const { container } = render(<Ouvir key={id} aula={{ id, nome: "Filas", trilha: "A" }} audio={audio} secoes={secoes} proxima={{ id: "a-9", nome: "Travas" }} />);
    return container.querySelector("audio")!;
  };
  beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(async function (this: HTMLMediaElement) { fireEvent.play(this); });
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (this: HTMLMediaElement) { fireEvent.pause(this); });
    HTMLElement.prototype.scrollIntoView = vi.fn();
  });

  it("só mostra os controles depois de começar, e ignora partes que não existem mais", async () => {
    const som = montar();
    expect(som.getAttribute("src")).toBe("/audio/a-1.m4a?v=v1");
    expect(screen.queryByLabelText("Velocidade")).toBeNull();
    await userEvent.click(botao("Ouvir a aula (3 min)"));
    expect(botao("Pausar")).toBeTruthy();
    expect(within(screen.getByLabelText("Parte da aula")).getAllByRole("option").map((o) => o.textContent)).toEqual(["Início", "Um", "Dois"]);
  });

  it("pula de parte, guarda a posição e retoma dela", async () => {
    const som = montar();
    await userEvent.click(botao(/^Ouvir/));
    await userEvent.selectOptions(screen.getByLabelText("Parte da aula"), "Dois");
    expect(som.currentTime).toBe(90);
    await userEvent.click(botao("Voltar 15 segundos"));
    expect(guardado().posicoes["a-1"]).toBe(75);
    cleanup();
    const outro = montar();
    await userEvent.click(botao(/^Ouvir/));
    expect(outro.currentTime).toBe(75);
  });

  it("aceita dados guardados inválidos", async () => {
    localStorage.setItem("mapa-estudos-audio", '{"velocidade":"x","posicoes":5}');
    montar();
    await userEvent.click(botao(/^Ouvir/));
    expect((screen.getByLabelText("Velocidade") as HTMLSelectElement).value).toBe("1");
  });

  it("no fim, segue para a próxima, que começa sozinha; desmarcado, para", async () => {
    let som = montar();
    await userEvent.click(botao(/^Ouvir/));
    fireEvent.ended(som);
    expect(nav.push).toHaveBeenCalledWith("/aulas/a-9");
    cleanup();
    som = montar("a-9");
    expect(botao("Pausar")).toBeTruthy();
    nav.push.mockClear();
    await userEvent.click(screen.getByLabelText("Seguir para a próxima"));
    fireEvent.ended(som);
    expect(nav.push).not.toHaveBeenCalled();
  });
});
