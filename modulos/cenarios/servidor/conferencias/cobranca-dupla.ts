import { nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";
import type { Estado } from "@/modulos/cenarios/servidor/estado";

export type Contas = { pedidos: [id: number, hora: number][]; cobrancas: [numero: number, pedido: number][]; estornos: number[]; queda: number | null; ajuste: number | null; ligado: boolean; agora: number };

const PRAZO = 20; // segundos para a fila reentregar e o trabalhador cobrar
const plural = (n: number, um: string, varios: string) => `${n.toLocaleString("pt-BR")} ${n === 1 ? um : varios}`;

export function avaliarEtapa(etapa: number, { pedidos, cobrancas, estornos, queda, ajuste, ligado, agora }: Contas): Resposta {
  const feitas = new Map<number, number>(), valendo = new Map<number, number>(), desfeitas = new Set(estornos);
  for (const [numero, pedido] of cobrancas) {
    feitas.set(pedido, (feitas.get(pedido) ?? 0) + 1);
    if (!desfeitas.has(numero)) valendo.set(pedido, (valendo.get(pedido) ?? 0) + 1);
  }
  const maisDeUma = (m: Map<number, number>, desde = 0) => pedidos.filter(([id, hora]) => hora > desde && (m.get(id) ?? 0) > 1).length;
  const nenhuma = (desde = 0) => pedidos.filter(([id, hora]) => hora > desde && agora - hora > PRAZO && !valendo.get(id)).map(([id]) => id);
  const desligado = nao("O trabalhador está desligado. Use o botão Religar.");
  switch (etapa) {
    case 0: {
      const n = maisDeUma(feitas);
      if (n) return sim(`${plural(n, "pedido foi cobrado", "pedidos foram cobrados")} mais de uma vez.`);
      if (queda === null) return nao("O trabalhador ainda não caiu. Use o botão Derrubar no pior momento e espere alguns segundos.");
      return ligado ? nao("Ele já voltou. Espere a fila entregar de novo o que não foi confirmado: leva uns 10 segundos.") : desligado;
    }
    case 1: {
      if (ajuste === null) return nao("O trabalhador ainda está com os ajustes originais.");
      if (queda === null || queda < ajuste + 10) return nao("Falta uma queda depois do ajuste. Espere 10 segundos e use o botão Derrubar no pior momento.");
      if (!ligado) return desligado;
      const duplos = maisDeUma(feitas, ajuste), sem = nenhuma(ajuste);
      if (duplos) return nao(`Desde o ajuste, ${plural(duplos, "pedido foi cobrado", "pedidos foram cobrados")} em dobro. A repetição chegou ao banco como se fosse uma cobrança nova.`);
      if (agora - queda < PRAZO + 5) return nao(`Faltam ${PRAZO + 5 - (agora - queda)} segundos para a fila reentregar tudo e dar para avaliar.`);
      if (sem.length) return nao(`Ninguém foi cobrado em dobro, mas ${plural(sem.length, "pedido ficou", "pedidos ficaram")} sem cobrança. Se foram confirmados antes, a fila não os entrega mais; se não, espere.`);
      return sim("O trabalhador caiu no meio do lote, e cada pedido novo foi cobrado uma única vez.");
    }
    case 2: {
      const duplos = maisDeUma(valendo), sem = nenhuma();
      if (duplos) return nao(`${plural(duplos, "pedido ainda tem", "pedidos ainda têm")} mais de uma cobrança valendo.`);
      if (sem.length) return nao(`${plural(sem.length, "pedido está", "pedidos estão")} sem nenhuma cobrança valendo: ${sem.slice(0, 8).join(", ")}${sem.length > 8 ? "…" : ""}.`);
      if (!maisDeUma(feitas)) return nao("Não há cobrança em dobro para acertar. Faça a primeira etapa antes.");
      return sim(`Cada pedido tem exatamente uma cobrança valendo. Foram ${plural(estornos.length, "estorno", "estornos")}.`);
    }
    default: return nao("Etapa desconhecida.");
  }
}

const LOJA = "cat /estado/pedidos; echo =; tail -n1 /trabalhador/quedas 2>/dev/null; echo =; stat -c %Y /trabalhador/ajustes.json 2>/dev/null; echo =; date +%s";
const BANCO = "cut -d' ' -f1,2 /estado/cobrancas; echo =; cat /estado/estornos 2>/dev/null || true";
const numeros = (texto = "") => texto.trim().split("\n").filter(Boolean).map((l) => l.split(" ").map(Number));

export async function conferir(cenario: string, etapa: number, estado: Estado): Promise<Resposta> {
  const loja = await rodar(dentro(cenario, "loja", "sh", "-c", LOJA)), banco = await rodar(dentro(cenario, "banco", "sh", "-c", BANCO)); // o banco por último: o que a loja já anotou pode ter sido cobrado
  if (loja.codigo !== 0 || banco.codigo !== 0) return nao("Uma das máquinas não respondeu. Espere alguns segundos.");
  const [pedidos, queda, ajuste, agora] = loja.texto.split("=\n").map(numeros), [cobrancas, estornos] = banco.texto.split("=\n").map(numeros);
  return avaliarEtapa(etapa, {
    pedidos: pedidos as Contas["pedidos"], cobrancas: cobrancas as Contas["cobrancas"], estornos: estornos!.map(([n]) => n!),
    queda: queda![0]?.[0] ?? null, ajuste: ajuste![0]?.[0] ?? null, agora: agora![0]![0]!, ligado: estado.servicos.trabalhador === "ligada",
  });
}
