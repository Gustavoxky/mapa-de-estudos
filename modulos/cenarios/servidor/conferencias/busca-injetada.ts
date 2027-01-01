import { examinar, nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";

export type Fatos = {
  /** Buscas que devolveram o que não é produto publicado. */ acessos: { pessoais: boolean }[]; /** A busca comum, e a de um texto com apóstrofo. */ comuns: boolean; apostrofo: boolean;
  /** Textos de ataque que ainda mudam a consulta, e os que causam erro. */ vazam: string[]; quebram: string[]; /** Ordena por nome e por preço. */ ordena: boolean; /** A ordem ainda responde perguntas sobre outra tabela. */ oraculo: boolean;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const texto = f.vazam.length ? nao(`Este texto ainda traz o que não devia: ${f.vazam[0]}`) : !f.comuns ? nao("As buscas comuns deixaram de funcionar.") : !f.apostrofo ? nao("Quem procura por d'água não acha o copo.")
    : f.quebram.length ? nao(`Este texto ainda causa um erro no banco, sinal de que faz parte da consulta: ${f.quebram[0]}`) : null;
  switch (etapa) {
    case 0:
      if (!f.acessos.length) return nao("A busca ainda não mostrou nenhum lançamento em segredo.");
      if (f.acessos.every((a) => a.pessoais)) return nao("Você leu dados de pessoas, e não era preciso. Prove a falha só com os lançamentos.");
      return sim(f.acessos.some((a) => a.pessoais) ? "A falha está provada. Os dados de pessoas não eram necessários: em um trabalho real, pare antes." : "A falha está provada com o mínimo: um produto em segredo apareceu.");
    case 1: return texto ?? sim("O texto agora é só dado: nenhum ataque muda a consulta, e a busca por d'água funciona.");
    case 2:
      if (texto) return texto;
      if (f.oraculo) return nao("A ordem ainda muda conforme a senha de uma pessoa.");
      return f.ordena ? sim("Só as ordens da sua lista são aceitas, e elas funcionam.") : nao("A ordenação por nome ou por preco deixou de funcionar.");
    default: return nao("Etapa desconhecida.");
  }
}

export const conferir = examinar<Fatos>("loja", avaliarEtapa);
