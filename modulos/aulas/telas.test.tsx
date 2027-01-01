// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Ouvir } from "@/modulos/aulas/Ouvir";

const nav = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => nav }));

const botao = (name: string | RegExp) => screen.getByRole("button", { name });

beforeEach(() => { nav.push.mockClear(); });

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
