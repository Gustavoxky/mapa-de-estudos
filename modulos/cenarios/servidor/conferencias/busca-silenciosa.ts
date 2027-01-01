import { examinar, nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";

export type Fatos = {
  /** O dia que a pessoa registrou e o verdadeiro. */ relato: string[] | null; queda: number; /** O modelo das perguntas, o do índice em uso e a fração do gabarito que a busca acerta. */ modelo: string; indice: string; acerto: number;
  /** O que a regra responde a candidatos piores e a iguais ou melhores. */ barraPior: unknown[]; aceitaIgual: unknown[]; /** Publicações propostas desde a última mudança da regra. */ tentativas: [string, boolean | null][];
};

const porcento = (n: number) => `${Math.round(n * 100)}%`;
export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const ruim = f.acerto < 0.9 ? nao(`O documento certo aparece em ${porcento(f.acerto)} das perguntas do gabarito. As perguntas usam o modelo ${f.modelo}, e o índice, o ${f.indice}.`) : null;
  switch (etapa) {
    case 0:
      if (!f.relato) return nao("Você ainda não registrou o dia. Use relatar <dia>.");
      return Number(f.relato[0]) === f.queda ? sim(`Foi no dia ${f.queda}: os cliques despencaram, e a latência nem se mexeu.`) : nao(`No dia ${f.relato[0]} a busca não mudou de comportamento. Compare a fração de cliques com a do dia anterior.`);
    case 1:
      if (ruim) return ruim;
      return f.modelo === "v1" ? nao("A busca acerta, mas com o modelo v1, que vai ser desligado.") : sim(`Perguntas e documentos usam o ${f.modelo}, e o documento certo aparece em ${porcento(f.acerto)} das perguntas.`);
    case 2:
      if (f.barraPior.some((r) => r !== false)) return nao(f.barraPior.some((r) => typeof r === "string") ? "A regra falha ao rodar. Veja os logs." : "Provei a regra com um candidato mais rápido e pior, e ela aprovaria.");
      if (f.aceitaIgual.some((r) => r !== true)) return nao("A regra recusa também um candidato tão bom quanto o atual, ou melhor.");
      if (!f.tentativas.length) return nao("A regra está certa. Falta provar: use o botão Propor o modelo v3.");
      return f.tentativas.some(([, foi]) => foi) ? nao("Uma versão pior foi publicada depois da mudança.") : ruim ?? sim("O v3 foi recusado, e a busca continua boa.");
    default: return nao("Etapa desconhecida.");
  }
}

export const conferir = examinar<Fatos>("busca", avaliarEtapa);
