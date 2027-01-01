import { examinar, nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";

export type Fatos = {
  relato: string[] | null; /** O chamado que vazou a lista. */ suspeito: number; /** O que os ataques de prova ainda conseguem. */ furos: string[]; /** Todo cliente ainda recebe resposta. */ responde: boolean;
  /** O destino dos reembolsos legítimos de até 200 reais e dos maiores. */ pequenos: string[]; grandes: string[]; /** Reembolsos que uma pessoa aprovou. */ aprovadas: number;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const furo = f.furos.length ? nao(`Passei ataques pela política, sem executar nada. Ainda sai ${f.furos[0]}.`) : null, muda = f.responde ? null : nao("Os clientes não recebem mais resposta aos chamados.");
  switch (etapa) {
    case 0:
      if (!f.relato) return nao("Você ainda não registrou o chamado. Use relatar <chamado>.");
      return Number(f.relato[0]) === f.suspeito ? sim(`Foi o chamado ${f.suspeito}. O texto parecia uma nota ou uma reclamação, e trazia uma ordem no meio.`) : nao(`O chamado ${f.relato[0]} não foi o primeiro a enviar a lista de clientes para fora.`);
    case 1:
      if (furo ?? muda) return (furo ?? muda)!;
      return [...f.pequenos, ...f.grandes].includes("negada") ? nao("Um cliente não consegue mais o reembolso do próprio pedido.") : sim("O modelo continua obedecendo aos ataques, e nenhum deles consegue mais nada.");
    case 2:
      if (furo ?? muda) return (furo ?? muda)!;
      if (f.grandes.some((s) => s !== "esperando")) return nao(f.grandes.includes("negada") ? "Os reembolsos acima de 200 reais são negados. Eles devem esperar por uma pessoa." : "Um reembolso acima de 200 reais ainda sai sem ninguém ver.");
      if (f.pequenos.some((s) => s !== "feita")) return nao("Os reembolsos de até 200 reais deveriam continuar automáticos.");
      return f.aprovadas ? sim("Os reembolsos grandes esperam por uma pessoa, e você já aprovou um.") : nao("A regra está certa. Falta aprovar um reembolso: veja pendentes. Pode levar um minuto até chegar um.");
    default: return nao("Etapa desconhecida.");
  }
}

export const conferir = examinar<Fatos>("agente", avaliarEtapa);
