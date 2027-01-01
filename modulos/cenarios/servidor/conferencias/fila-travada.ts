import { nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";

export type Fatos = {
  /** Mensagens por ler em cada partição. */ atraso: number[]; aoFalhar: string; /** Puladas que ninguém releu. */ descartadas: number; separadas: number;
  /** Desde a última mudança de tratar.py: separadas e mensagens no formato novo que deram certo. */ separadasDepois: number; novasDepois: number;
  /** Produtos com preço errado ou mais velho que a última mensagem lida. */ errados: number[]; reprocesso: { hora: number; total: number; falhas: number } | null; /** Preços que voltaram no tempo desde o último reprocessamento. */ regressoes: number;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const pior = f.atraso.indexOf(Math.max(...f.atraso)), travada = f.atraso[pior]! > 8 ? nao(`A partição ${pior} está parada, com ${f.atraso[pior]} mensagens por ler.`) : null;
  const perdidas = f.descartadas ? nao(`${f.descartadas} ${f.descartadas === 1 ? "mensagem foi descartada" : "mensagens foram descartadas"}. Elas ainda estão na fila: ajuste para separar e volte a partição.`) : null;
  switch (etapa) {
    case 0:
      if (travada ?? perdidas) return (travada ?? perdidas)!;
      if (f.aoFalhar !== "separar") return nao(f.separadas ? "A fila anda, mas a próxima mensagem ruim volta a causar o problema. Deixe o ajuste em separar." : "As partições estão em dia por enquanto. Espere a primeira mensagem do parceiro, em alguns segundos.");
      return f.separadas ? sim("As quatro partições andam, e as mensagens com problema estão guardadas.") : nao("Nenhuma mensagem foi separada ainda. Espere alguns segundos.");
    case 1:
      if (travada ?? perdidas) return (travada ?? perdidas)!;
      if (f.separadasDepois) return nao("O código mudou, mas uma mensagem do parceiro ainda foi separada depois disso. Veja o erro nos logs da loja.");
      if (!f.novasDepois) return nao("Desde a última mudança do código, nenhuma mensagem no formato novo deu certo. Elas chegam a cada 4 segundos.");
      return f.errados.length ? nao(`O preço do produto ${f.errados[0]} não é o da última mensagem lida. Confira a conversão, ou espere a próxima mudança dele.`) : sim("Os dois formatos funcionam, e todos os preços estão certos.");
    case 2:
      if (!f.reprocesso) return nao("As mensagens separadas ainda não foram reprocessadas.");
      if (!f.reprocesso.total) return nao("Não havia nada separado para reprocessar. Faça a primeira etapa antes.");
      if (f.reprocesso.falhas) return nao(`${f.reprocesso.falhas} das ${f.reprocesso.total} mensagens falharam de novo.`);
      if (f.regressoes) return nao("O reprocessamento fez um produto voltar para um preço antigo. Corrija /loja/tratar.py e reprocesse de novo.");
      if (travada ?? perdidas) return (travada ?? perdidas)!;
      return f.errados.length ? nao(`O preço do produto ${f.errados[0]} não é o da última mensagem lida.`) : sim(`${f.reprocesso.total} mensagens antigas foram reprocessadas, e nenhum preço voltou no tempo.`);
    default: return nao("Etapa desconhecida.");
  }
}

export async function conferir(cenario: string, etapa: number): Promise<Resposta> {
  const exame = await rodar(dentro(cenario, "loja", "python3", "/cenario/exame.py"));
  return exame.codigo === 0 ? avaliarEtapa(etapa, JSON.parse(exame.texto)) : nao("A loja não respondeu. Veja se /loja/tratar.py ainda existe e confira de novo.");
}
