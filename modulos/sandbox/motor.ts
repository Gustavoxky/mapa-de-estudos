import { RAIZ } from "@/modulos/comum/raiz";

export type Linguagem = "python" | "sql";
export type Fim = "ok" | "erro" | "parado";
/** O que aparece depois de executar. Só os exercícios têm testes que passam ou falham. */
export type Resultado = Fim | "passou" | "falhou";
type Mensagem = { tipo: "pronto" } | { tipo: "saida"; id: number; texto: string } | { tipo: "fim"; id: number; ok: boolean };
type Pedido = { escrever: (texto: string) => void; terminar: (fim: Fim) => void };
type Motor = { worker: Worker; pronto: boolean; pedidos: Map<number, Pedido> };

const motores = new Map<Linguagem, Motor>();
let ultimo = 0;

function encerrar(linguagem: Linguagem, fim: Fim, aviso?: string) {
  const motor = motores.get(linguagem);
  if (!motor) return;
  motores.delete(linguagem);
  motor.worker.terminate();
  for (const p of motor.pedidos.values()) {
    if (aviso) p.escrever(aviso);
    p.terminar(fim);
  }
}

function ligar(linguagem: Linguagem): Motor {
  // Um worker criado de um blob herda a política da página (app/layout.tsx), que bloqueia a internet em qualquer hospedagem.
  const endereco = URL.createObjectURL(new Blob([`import "${location.origin}${RAIZ}/sandbox/${linguagem}.js";`], { type: "text/javascript" }));
  const worker = new Worker(endereco, { type: "module" });
  const motor: Motor = { worker, pronto: false, pedidos: new Map() };
  worker.onmessage = ({ data }: MessageEvent<Mensagem>) => {
    if (data.tipo === "pronto") { URL.revokeObjectURL(endereco); motor.pronto = true; return; }
    const pedido = motor.pedidos.get(data.id);
    if (data.tipo === "saida") pedido?.escrever(data.texto);
    else { motor.pedidos.delete(data.id); pedido?.terminar(data.ok ? "ok" : "erro"); }
  };
  worker.onerror = () => {
    if (motores.get(linguagem) === motor) encerrar(linguagem, "erro", "O motor não carregou ou parou. Confira a conexão e execute de novo.\n");
  };
  motores.set(linguagem, motor);
  return motor;
}

/** Diz se a próxima execução ainda precisa baixar e iniciar o motor. */
export const precisaCarregar = (linguagem: Linguagem) => !motores.get(linguagem)?.pronto;

/** Roda em outro processo do navegador, para que um laço infinito não trave a página. */
export function executar(linguagem: Linguagem, codigo: string, escrever: (texto: string) => void): Promise<Fim> {
  const motor = motores.get(linguagem) ?? ligar(linguagem);
  const id = ++ultimo;
  return new Promise((terminar) => {
    motor.pedidos.set(id, { escrever, terminar });
    motor.worker.postMessage({ id, codigo });
  });
}

export const parar = (linguagem: Linguagem) => encerrar(linguagem, "parado");
