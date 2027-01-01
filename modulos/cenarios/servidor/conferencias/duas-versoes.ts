import { nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";

/** O que uma cópia usa: a versão, quais formatos ela sabe ler e os campos dos pedidos que gravou nos últimos 3 segundos. */
export type Copia = { versao: string; le: { antigo: boolean; novo: boolean }; grava: string[] };
export type Fatos = {
  /** Pedidos com o campo antigo, com o novo e sem o novo. */ antigos: number; novos: number; semCentavos: number; copias: Record<string, Copia>;
  /** Alguém já gravou no formato novo, e há quantos segundos começou a sequência atual. */ gravouNovo: boolean; haQuanto: number | null;
  /** Erros nos últimos 4 segundos, desde 5 segundos antes de o formato novo começar e desde 5 segundos antes de as versões atuais entrarem. */ errosAgora: number; errosNaEntrada: number; errosNaVersao: number;
};

const quantos = (n: number) => `${n} ${n === 1 ? "erro" : "erros"}`;
export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const copias = Object.entries(f.copias), gravaNovo = (c: Copia) => c.grava.length > 0 && c.grava.every((g) => g.split("+").includes("total_centavos"));
  /** Uma cópia que não lê algum formato presente no banco: o erro pode ser raro, mas vem. */
  const cega = copias.find(([, c]) => (f.semCentavos > 0 && !c.le.antigo) || (f.novos > 0 && !c.le.novo));
  switch (etapa) {
    case 0:
      if (!f.gravouNovo) return nao("A v2 ainda não gravou nenhum pedido. Use o botão Publicar a v2.");
      if (cega) return nao(`A ${cega[0]} usa a ${cega[1].versao}, que não lê ${f.novos > 0 && !cega[1].le.novo ? `os ${f.novos} pedidos gravados em centavos` : "os pedidos antigos"}.`);
      return f.errosAgora ? nao(`Houve ${quantos(f.errosAgora)} nos últimos segundos. Espere um pouco e confira de novo.`) : sim("Código e dados voltaram, e todo pedido do banco pode ser lido pelas duas cópias.");
    case 1: {
      const antiga = copias.find(([, c]) => !gravaNovo(c));
      if (antiga) return nao(`A ${antiga[0]}, com a ${antiga[1].versao}, ainda não grava em centavos.`);
      if (cega) return nao(`A ${cega[0]} usa a ${cega[1].versao}, que não lê todos os pedidos do banco.`);
      if (f.errosNaEntrada) return nao(`As duas gravam em centavos, mas houve ${quantos(f.errosNaEntrada)} no caminho. Volte as duas para uma versão que grava o formato antigo, espere 10 segundos e repita.`);
      return (f.haQuanto ?? 0) < 8 ? nao("Está indo bem. Espere alguns segundos para ter certeza.") : sim("As duas cópias gravam em centavos, e nenhum cliente viu erro durante a troca.");
    }
    case 2: {
      if (f.antigos) return nao(`Ainda há ${f.antigos.toLocaleString("pt-BR")} pedidos com o campo antigo.`);
      const sobra = copias.find(([, c]) => c.le.antigo || !gravaNovo(c) || c.grava.some((g) => g.split("+").includes("total")));
      if (sobra) return nao(`A ${sobra[0]} usa a ${sobra[1].versao}, que ainda conhece o formato antigo.`);
      if (cega) return nao(`A ${cega[0]} não lê todos os pedidos do banco.`);
      return f.errosNaVersao ? nao(`A mudança terminou, mas houve ${quantos(f.errosNaVersao)} perto da última publicação. Volte para a versão que lê os dois formatos, espere 10 segundos e publique de novo.`) : sim("Só existe um formato, no código e nos dados, e ninguém percebeu a mudança.");
    }
    default: return nao("Etapa desconhecida.");
  }
}

export async function conferir(cenario: string, etapa: number): Promise<Resposta> {
  const exame = await rodar(dentro(cenario, "loja1", "python3", "/cenario/exame.py"));
  return exame.codigo === 0 ? avaliarEtapa(etapa, JSON.parse(exame.texto)) : nao("A loja1 não respondeu. Espere alguns segundos.");
}
