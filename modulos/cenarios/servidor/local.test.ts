import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { trilhas } from "@/modulos/aulas/conteudo";
import { cenarios } from "@/modulos/cenarios/cenarios";
import { avaliarEtapa, type Banco, type Fatos } from "@/modulos/cenarios/servidor/conferencias/primario-caiu";
import { conferencias } from "@/modulos/cenarios/servidor/conferencias";
import { avaliar, sistemaDe } from "@/modulos/cenarios/servidor/diagnostico";
import { lerEstado } from "@/modulos/cenarios/servidor/estado";
import { recusa } from "@/modulos/cenarios/servidor/guarda";

const docker = vi.hoisted(() => ({ rodar: vi.fn(), transmitir: vi.fn() }));
vi.mock("@/modulos/cenarios/servidor/docker", async (original) => ({ ...(await original<object>()), ...docker }));
const { responder } = await import("@/modulos/cenarios/servidor/api");

const pedido = (mudar: Record<string, string | null> = {}, corpo?: unknown) => {
  const h = new Map<string, string>(Object.entries({ host: "localhost:3210", origin: "http://localhost:3210", "sec-fetch-site": "same-origin", "x-mapa-local": "1" }));
  for (const [k, v] of Object.entries(mudar)) if (v === null) h.delete(k); else h.set(k, v);
  return { method: corpo === undefined ? "GET" : "POST", headers: { get: (n: string) => h.get(n) ?? null }, text: async () => JSON.stringify(corpo) } as unknown as Request;
};

describe("guarda (R15)", () => {
  it("aceita só o próprio app", () => {
    expect(recusa(pedido(), true)).toBeNull();
    expect(recusa(pedido({ origin: null, "sec-fetch-site": null, host: "127.0.0.1:3210" }), true)).toBeNull();
  });
  it.each([
    [{ host: "mal.example:3210" }, "host"], [{ host: "localhost.mal.example" }, "host"], [{ host: null }, "host"],
    [{ origin: "https://mal.example" }, "origem"], [{ origin: "null" }, "origem"], [{ origin: "http://localhost:3000" }, "origem"],
    [{ "sec-fetch-site": "cross-site" }, "origem"], [{ "sec-fetch-site": "same-site" }, "origem"], [{ "x-mapa-local": null }, "cabecalho"],
  ])("recusa %o", (mudar, motivo) => expect(recusa(pedido(mudar), true)).toBe(motivo));
  it("fica desligada sem MAPA_LOCAL", () => expect(recusa(pedido(), false)).toBe("desligada"));
});

describe("API (R13, R16)", () => {
  beforeEach(() => {
    vi.stubEnv("MAPA_LOCAL", "1");
    docker.rodar.mockReset().mockResolvedValue({ codigo: 0, texto: "", erro: "" });
    docker.transmitir.mockReset().mockReturnValue(new Response("ok"));
  });
  afterEach(() => vi.unstubAllEnvs());
  const nada = () => { expect(docker.rodar).not.toHaveBeenCalled(); expect(docker.transmitir).not.toHaveBeenCalled(); };

  it("não executa nada fora do que o projeto declara", async () => {
    for (const [caminho, corpo] of [
      [["cenarios", "../../etc", "subir"], {}], [["cenarios", "primario-caiu", "executar"], {}], [["cenarios", "primario-caiu", "acao"], { acao: "rm" }],
      [["cenarios", "primario-caiu", "acao"], { acao: ["kill"] }], [["cenarios", "primario-caiu", "terminal"], { servico: "--privileged" }],
      [["cenarios", "primario-caiu", "conferir"], { etapa: 99 }], [["cenarios", "primario-caiu", "subir", "x"], {}], [["terminal", "inventada"], { dados: "ls" }],
    ] as [string[], unknown][]) expect((await responder(pedido({}, corpo), caminho)).status, caminho.join("/")).toBe(404);
    nada();
  });
  it("recusa antes de chamar o Docker", async () => {
    expect((await responder(pedido({ origin: "https://mal.example" }, {}), ["cenarios", "primario-caiu", "subir"])).status).toBe(403);
    nada();
  });
  it("não muda nada por GET", async () => {
    expect((await responder(pedido(), ["cenarios", "primario-caiu", "subir"])).status).toBe(404);
    nada();
  });
  it("apaga só o projeto do cenário e não atende dois pedidos ao mesmo tempo", async () => {
    expect((await responder(pedido({}, {}), ["cenarios", "primario-caiu", "apagar"])).status).toBe(200);
    const [args, , soltar] = docker.transmitir.mock.calls[0]!;
    expect(args.slice(0, 3)).toEqual(["compose", "-p", "mapa-primario-caiu"]);
    expect(args).toContain("-v");
    expect((await responder(pedido({}, {}), ["cenarios", "primario-caiu", "subir"])).status).toBe(409);
    soltar();
    expect((await responder(pedido({}, {}), ["cenarios", "primario-caiu", "subir"])).status).toBe(200);
    docker.transmitir.mock.calls[1]![2]();
  });
});

describe("variantes (013 R6)", () => {
  beforeEach(() => { vi.stubEnv("MAPA_LOCAL", "1"); docker.transmitir.mockReset().mockReturnValue(new Response("ok")); });
  afterEach(() => vi.unstubAllEnvs());
  it("só sobe a que o projeto declara para aquele cenário", async () => {
    const subir = (id: string, variante?: unknown) => responder(pedido({}, { variante }), ["cenarios", id, "subir"]);
    for (const [id, v] of [["sem-conexoes", "z"], ["sem-conexoes", "b; rm"], ["sem-conexoes", ""], ["sem-conexoes", ["b"]], ["primario-caiu", "b"], ["processo-some", "a"]] as const) expect((await subir(id, v)).status).toBe(404);
    expect(docker.transmitir).not.toHaveBeenCalled();
    for (const v of ["b", undefined]) {
      expect((await subir("sem-conexoes", v)).status).toBe(200);
      const [args, , soltar, variante] = docker.transmitir.mock.lastCall!;
      expect([variante, args.includes("b")]).toEqual([v, false]);
      soltar();
    }
  });
});

describe("diagnóstico (R7, R8)", () => {
  const certo = (texto: string) => ({ codigo: 0, texto, erro: "" }), falha = (erro = "") => ({ codigo: 1, texto: "", erro });
  const cliente = certo("Docker version 29.7.2, build a7dcaa6"), compose = certo("5.4.0");
  it("reconhece o sistema", () => expect(["darwin", "win32", "linux", "freebsd"].map(sistemaDe)).toEqual(["macos", "windows", "linux", "linux"]));
  it("tudo pronto", () => expect(avaliar("macos", cliente, certo("29.7.2 8"), compose).map((f) => f.estado)).toEqual(["pronto", "pronto", "pronto"]));
  it("sem Docker, dá o comando de cada sistema", () => {
    const sem = { codigo: null, texto: "", erro: "ENOENT" };
    expect(avaliar("macos", sem, sem, sem)[0]).toMatchObject({ estado: "ausente", comando: expect.stringContaining("brew") });
    expect(avaliar("windows", sem, sem, sem)[0]).toMatchObject({ comando: expect.stringContaining("winget") });
    expect(avaliar("linux", sem, sem, sem)[0]!.endereco).toContain("/engine/install/");
  });
  it("separa parado de sem permissão", () => {
    expect(avaliar("linux", cliente, falha("Cannot connect to the Docker daemon"), compose)[1]).toMatchObject({ estado: "parado", comando: "sudo systemctl start docker" });
    expect(avaliar("linux", cliente, falha("permission denied while trying to connect"), compose)[1]!.estado).toBe("sem-permissao");
  });
  it("aponta versões antigas e a falta do Compose", () => {
    expect(avaliar("linux", certo("Docker version 20.10.5"), certo(""), certo("2.19.1")).map((f) => f.estado)).toEqual(["antigo", "pronto", "antigo"]);
    expect(avaliar("linux", cliente, certo(""), falha())[2]!.estado).toBe("ausente");
  });
});

describe("conferências (R12, R18)", () => {
  const primario: Banco = { maquina: true, papel: "primario", recebendo: false }, replica: Banco = { maquina: true, papel: "replica", recebendo: true };
  const caida: Banco = { maquina: false, papel: null, recebendo: false }, muda: Banco = { maquina: true, papel: null, recebendo: false };
  const fatos = (p: Banco, r: Banco, servidor = "replica", idade = 1): Fatos => ({ primario: p, replica: r, loja: { servidor, idade } });
  const passou = (etapa: number, f: Fatos) => avaliarEtapa(etapa, f).passou;
  it("cada etapa passa no seu estado", () => {
    expect(passou(0, fatos(primario, replica, "primario"))).toBe(true);
    expect(passou(1, fatos(caida, { ...replica, recebendo: false }))).toBe(true);
    expect(passou(2, fatos(caida, primario))).toBe(true);
    expect(passou(3, fatos(replica, primario))).toBe(true);
  });
  it("e não passa antes da hora", () => {
    expect(passou(0, fatos(caida, { ...replica, recebendo: false }))).toBe(false);
    expect(passou(1, fatos(muda, replica))).toBe(false);
    expect(passou(2, fatos(caida, replica))).toBe(false);
    expect(passou(2, fatos(caida, primario, "primario", 30))).toBe(false);
    expect(passou(2, { ...fatos(caida, primario), loja: null })).toBe(false);
    for (const p of [caida, muda, { ...replica, recebendo: false }]) expect(passou(3, fatos(p, primario))).toBe(false);
  });
  it("dois primários reprovam em qualquer etapa", () => {
    for (const e of [0, 1, 2, 3]) expect(avaliarEtapa(e, fatos(primario, primario))).toMatchObject({ passou: false, texto: expect.stringContaining("dois primários") });
  });
});

it("o estado vem da lista do Docker (R14)", () => {
  expect(lerEstado("")).toEqual({ existe: false, vez: "", servicos: {}, ocupado: false });
  expect(lerEstado("loja\trunning\tb2\nprimario\texited\ta1\n")).toMatchObject({ existe: true, vez: "a1 b2", servicos: { loja: "ligada", primario: "desligada" } });
  expect(lerEstado("loja\trunning\tb2\tb\n").variante).toBe("b");
  expect(lerEstado("loja\trunning\tb2\t\n")).not.toHaveProperty("variante");
});

const aulas = trilhas.flatMap((t) => t.aulas.map((a) => a.id));
it("cada cenário tem conferências, aula, ações e comandos sobre máquinas que existem", () => {
  expect(new Set(cenarios.map((c) => c.id)).size).toBe(cenarios.length);
  for (const c of cenarios) {
    expect(conferencias[c.id], c.id).toBeTypeOf("function");
    expect(aulas).toContain(c.aula);
    const ids = c.servicos.map((s) => s.id);
    for (const a of c.acoes) expect(ids).toContain(a.servico);
    for (const e of c.etapas) for (const x of e.comandos) expect(ids).toContain(x.onde);
  }
});
