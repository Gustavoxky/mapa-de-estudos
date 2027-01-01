import { examinar, nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";

export type Fatos = {
  /** Cada entrada na gestão: se o token era falso. */ entradas: boolean[]; /** O token verdadeiro ainda vale. */ aceitaBom: boolean; /** Tokens falsos, e verdadeiros fora de lugar, que ainda são aceitos. */ falsos: string[]; fora: string[];
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const falso = f.falsos.length ? nao(`Ainda é aceito um token ${f.falsos[0]}.`) : f.aceitaBom ? null : nao("Um token verdadeiro, dentro do prazo, está sendo recusado.");
  switch (etapa) {
    case 0:
      if (f.entradas.includes(true)) return sim("Você entrou como gestor com um token que o provedor nunca assinou.");
      return nao(f.entradas.length ? "Alguém entrou na gestão, mas com um token assinado pelo provedor. Isso fica para a etapa 3: agora, faça o seu." : "Ninguém entrou na gestão ainda.");
    case 1: return falso ?? sim("Só passa o que o provedor assinou, com o algoritmo que o painel escolheu.");
    case 2: return falso ?? (f.fora.length ? nao(`Ainda é aceito um token ${f.fora[0]}, com assinatura verdadeira.`) : sim("O token precisa ser verdadeiro, deste emissor, para este painel e dentro do prazo."));
    default: return nao("Etapa desconhecida.");
  }
}

export const conferir = examinar<Fatos>("painel", avaliarEtapa);
