import { examinar, nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";

export type Fatos = {
  relato: string[] | null; /** O cliente que mais custou. */ culpado: string; /** montar ainda envia instruções, histórico, hora e pergunta. */ completo: boolean; /** Chamadas desde a mudança, e a fração da entrada que o provedor já conhecia. */ chamadas: number; aproveitada: number;
  /** O que o limite responde a tarefas comuns, a tarefas presas e a clientes que já gastaram demais. */ normais: unknown[]; presos: unknown[]; caros: unknown[]; /** O que o limite já fez ao vivo. */ parouPreso: boolean; parouOutros: string[];
  /** O passo mais alto nos últimos 8 segundos. */ longe: number;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  switch (etapa) {
    case 0:
      if (!f.relato) return nao("Você ainda não registrou o cliente. Use relatar <cliente>, como em relatar c07.");
      return f.relato[0] === f.culpado ? sim(`O ${f.culpado} custou mais que todos. São poucas tarefas, com mais de cem passos cada uma.`) : nao(`O ${f.relato[0]} não é o que mais custou. Some o custo, e não as chamadas.`);
    case 1:
      if (!f.completo) return nao("Alguma informação deixou de ir para o modelo: instruções, histórico, hora e pergunta precisam continuar lá.");
      if (f.chamadas < 60) return nao("Espere alguns segundos para medir as chamadas feitas depois da mudança.");
      return f.aproveitada >= 0.7 ? sim(`${Math.round(f.aproveitada * 100)}% da entrada agora custa um décimo.`) : nao(`Só ${Math.round(f.aproveitada * 100)}% da entrada é aproveitada. Alguma coisa muda cedo demais no texto.`);
    case 2:
      if ([...f.normais, ...f.presos, ...f.caros].some((r) => typeof r === "string")) return nao("O limite falha ao rodar. Veja os logs.");
      if (f.normais.some((r) => !r)) return nao("O limite corta também uma tarefa comum: até 15 passos, uma ou duas repetições e menos de 5 dólares no dia.");
      if (f.presos.some((r) => r)) return nao("Uma tarefa que repete a mesma ação dezenas de vezes ainda continua.");
      if (f.caros.some((r) => r)) return nao("Um cliente que já passou de 5 dólares no dia ainda pode gastar.");
      if (f.parouOutros.length) return nao(`O limite parou uma tarefa comum do cliente ${f.parouOutros[0]}.`);
      return f.parouPreso && f.longe <= 25 ? sim("A tarefa presa para cedo, e ninguém mais é atingido.") : nao("A regra está certa. Espere alguns segundos até ela parar a tarefa presa.");
    default: return nao("Etapa desconhecida.");
  }
}

export const conferir = examinar<Fatos>("assistente", avaliarEtapa);
