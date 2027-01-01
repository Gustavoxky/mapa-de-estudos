import { examinar, nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";

export type Fatos = {
  relato: string[] | null; pesado: string; falante: string; /** Se escolher acerta em cada fila de prova; a terceira tem uma empresa só. */ escolhas: boolean[];
  /** Tarefas das outras empresas que chegaram depois da mudança e já começaram, e a espera de 95% delas. */ medidas: number; p95: number | null;
  /** O que aceitar responde a quem usa normalmente e a quem acumula demais. */ aceitaNormal: unknown[]; aceitaExcesso: unknown[]; /** Recusas ao vivo, desde a mudança. */ recusouPesado: number; recusouOutros: number; recentes: number;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const fila = !f.escolhas[2] ? nao("Quando só uma empresa tem tarefas, ela deveria ser atendida, em ordem de chegada.") : f.escolhas.includes(false) ? nao("Em uma fila de prova, uma empresa ainda esperou atrás de quem já ocupa vários trabalhadores.") : null;
  switch (etapa) {
    case 0:
      if (!f.relato) return nao("Você ainda não registrou a empresa. Use relatar <empresa>, como em relatar c07.");
      if (f.relato[0] === f.pesado) return sim(`A ${f.pesado} ocupa quase todo o tempo dos trabalhadores.`);
      return nao(f.relato[0] === f.falante ? `A ${f.falante} manda muitas tarefas, mas todas curtas. Compare o tempo usado.` : `A ${f.relato[0]} quase não usa os trabalhadores.`);
    case 1:
      if (fila) return fila;
      if (f.medidas < 15 || f.p95 === null) return nao("A escolha passou nas provas. Espere alguns segundos para medir o serviço.");
      return f.p95 < 1800 ? sim(`As outras empresas agora começam a ser atendidas em até ${f.p95} ms, em 95% dos casos. Antes eram mais de 10 segundos.`) : nao(`As outras empresas ainda esperam ${f.p95} ms. Espere um pouco e confira de novo.`);
    case 2:
      if ([...f.aceitaNormal, ...f.aceitaExcesso].some((r) => typeof r === "string")) return nao("aceitar falha ao rodar. Veja os logs.");
      if (f.aceitaNormal.some((r) => !r)) return nao("O limite recusa também quem usa normalmente: até 15 tarefas na fila, mesmo com 300 no total.");
      if (f.aceitaExcesso.some((r) => r)) return nao("Uma empresa com 60 tarefas esperando ainda consegue pôr mais.");
      if (fila) return fila;
      if (f.recentes < 60) return nao("O limite passou nas provas. Espere alguns segundos para medir o serviço.");
      if (f.recusouOutros) return nao(`${f.recusouOutros} tarefas de outras empresas foram recusadas nos últimos segundos. Espere um pouco e confira de novo.`);
      return f.recusouPesado ? sim("Só a empresa que exagera é recusada. As outras onze nem percebem.") : nao("Ninguém foi recusado ainda. Espere alguns segundos.");
    default: return nao("Etapa desconhecida.");
  }
}

export const conferir = examinar<Fatos>("servico", avaliarEtapa);
