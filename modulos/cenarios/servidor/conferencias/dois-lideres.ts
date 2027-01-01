import { nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";

export type Fatos = {
  /** Gravações aceitas de quem já tinha sido substituído. */ velhasAceitas: number; velhasAceitasDesdeRegra: number; /** Segundos desde a última gravação aceita do líder atual. */ ultimaValida: number | null;
  /** Horas do último congelamento e das últimas mudanças. */ congelou: number | null; regra: number; ajuste: number; /** O congelado já acordou e tentou gravar. */ acordou: boolean;
  /** O maior intervalo sem gravação desde o congelamento, em segundos. */ buraco: number | null; /** Trocas de líder e congelamentos desde o último ajuste. */ trocas: number; congelamentos: number;
};

const LIMITE = 6;
export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const congele = nao("Use o botão Congelar o líder e espere ele acordar."), dormindo = nao("O líder ainda está congelado. Espere alguns segundos."), gravando = f.ultimaValida !== null && f.ultimaValida < 4;
  const defesa = f.velhasAceitasDesdeRegra ? nao("O depósito aceitou a gravação de um líder que já tinha sido substituído.") : null;
  switch (etapa) {
    case 0:
      if (f.velhasAceitas) return sim("O líder antigo acordou e gravou por cima do novo. A trava funcionou como prometido, e mesmo assim houve dois líderes.");
      return f.congelou === null ? congele : dormindo;
    case 1:
      if (f.congelou === null || f.congelou < f.regra) return f.velhasAceitasDesdeRegra || f.congelou === null ? congele : nao("Falta um congelamento depois da última mudança da regra. Use o botão Congelar o líder.");
      if (defesa) return defesa;
      if (!f.acordou) return gravando || (f.ultimaValida ?? 99) < 25 ? dormindo : nao("Ninguém consegue gravar. A regra recusa também o líder atual.");
      return gravando ? sim("O líder antigo acordou, tentou gravar e foi recusado. O atual nem percebeu.") : nao("O líder antigo foi recusado, mas o atual também não consegue gravar.");
    case 2:
      if (!f.ajuste) return nao("A validade e a renovação ainda são as originais.");
      if (f.trocas > f.congelamentos) return nao(`Desde o ajuste, a liderança trocou ${f.trocas} vezes e houve ${f.congelamentos} ${f.congelamentos === 1 ? "congelamento" : "congelamentos"}. Algum líder saudável está perdendo o posto.`);
      if (f.congelou === null || f.congelou < f.ajuste) return nao("Falta um congelamento depois do ajuste. Espere alguns segundos e use o botão Congelar o líder.");
      if (!f.acordou || f.buraco === null) return dormindo;
      if (defesa) return defesa;
      if (f.buraco > LIMITE) return nao(`Ninguém gravou por ${f.buraco.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} segundos. Se você congelou logo depois do ajuste, a validade antiga ainda valia: congele de novo.`);
      return gravando ? sim(`A troca de líder deixou só ${f.buraco.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} segundos sem gravação, e ninguém perdeu o posto à toa.`) : nao("O líder atual não está gravando.");
    default: return nao("Etapa desconhecida.");
  }
}

export async function conferir(cenario: string, etapa: number): Promise<Resposta> {
  const exame = await rodar(dentro(cenario, "deposito", "python3", "/cenario/exame.py"));
  return exame.codigo === 0 ? avaliarEtapa(etapa, JSON.parse(exame.texto)) : nao("O depósito não respondeu. Espere alguns segundos.");
}
