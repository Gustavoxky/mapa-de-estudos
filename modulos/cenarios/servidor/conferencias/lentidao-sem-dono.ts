import { examinar, nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";

export type Fatos = {
  relato: string[] | null; /** O serviço e a região. */ certo: string[]; /** O cálculo, com uma tabela de prova: se o valor está certo, quantas idas fez e se todas levaram o rastro. */ calcula: boolean; idas: number; comRastro: boolean;
  /** Idas à tabela desde a mudança, e a fração delas com rastro. */ eventos: number; ligados: number; /** Pedidos da região lenta desde a mudança, e o tempo de 90% deles. */ pedidos: number; pior: number | null;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const conta = !f.calcula ? nao("O valor do frete saiu errado em uma conta de prova. Veja os logs de frete.") : !f.comRastro ? nao("As idas à tabela ainda não levam o rastro do pedido.") : null;
  switch (etapa) {
    case 0: {
      if (!f.relato) return nao("Você ainda não registrou a conclusão. Use relatar <serviço> <região>.");
      const [servico, regiao] = f.relato;
      if (regiao !== f.certo[1]) return nao(`Os pedidos de ${regiao} não são mais lentos que os outros.`);
      return servico === f.certo[0] ? sim(`Os pedidos de ${regiao} gastam quase todo o tempo em ${servico}.`) : nao(`A região é essa, mas o tempo não é gasto em ${servico}. Veja o rastro de um pedido lento.`);
    }
    case 1:
      if (conta) return conta;
      if (f.eventos < 10) return nao("O código está certo. Espere alguns segundos para chegarem pedidos novos.");
      return f.ligados >= 0.95 ? sim("Cada ida à tabela agora aparece no rastro do pedido que a causou.") : nao(`Só ${Math.round(f.ligados * 100)}% das idas à tabela têm rastro. Espere um pouco e confira de novo.`);
    case 2:
      if (conta) return conta;
      if (f.idas > 1) return nao(`Para um pedido com ${f.idas} faixas, o frete ainda foi ${f.idas} vezes à tabela.`);
      if (f.pedidos < 4 || f.pior === null) return nao("O código está certo. Espere alguns segundos para medir pedidos da região lenta.");
      return f.pior < 200 ? sim(`A região lenta agora responde em ${Math.round(f.pior)} ms, como as outras.`) : nao(`A região lenta ainda leva ${Math.round(f.pior)} ms.`);
    default: return nao("Etapa desconhecida.");
  }
}

export const conferir = examinar<Fatos>("loja", avaliarEtapa);
