import { nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";

export type Fatos = {
  /** A conta 7 já abriu um pedido de outro cliente. */ explorou: boolean; /** O status que a API devolve a cada um. */ proprio: number; alheio: number; atendimento: number;
  /** A lista sem filtro traz só e todos os pedidos da conta. */ minhaLista: boolean; /** Um cliente ainda consegue a lista de outro. */ listaAlheia: boolean; listaAtendimento: boolean;
  /** A conta e o número de pedidos que a pessoa registrou, e os verdadeiros. */ relato: [number, number] | null; conta: number; pedidos: number;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  switch (etapa) {
    case 0: return f.explorou ? sim("A conta 7 viu um pedido que não é dela. A falha está comprovada.") : nao("A conta 7 ainda não abriu, em /pedidos/<id>, nenhum pedido de outro cliente.");
    case 1:
      if (f.alheio === 200) return nao("Um cliente ainda consegue abrir o pedido de outro em /pedidos/<id>.");
      if (f.listaAlheia) return nao("A primeira porta está fechada, mas um cliente ainda consegue a lista de outro com ?cliente=.");
      if ([f.proprio, f.alheio, f.atendimento].includes(500)) return nao("Uma das regras falha ao rodar. Veja o erro nos logs da loja.");
      if (f.proprio !== 200 || !f.minhaLista) return nao("Os clientes não conseguem mais ver os próprios pedidos.");
      if (f.atendimento !== 200 || !f.listaAtendimento) return nao("O atendimento deixou de ver os pedidos dos clientes.");
      return sim("Cada cliente vê só os próprios pedidos, e o atendimento continua trabalhando.");
    case 2: {
      if (!f.relato) return nao("Você ainda não registrou a conclusão. Na loja, use relatar <conta> <pedidos>.");
      const [conta, pedidos] = f.relato;
      if (conta !== f.conta) return nao(`A conta ${conta} não é a que percorreu os pedidos.`);
      if (pedidos !== f.pedidos) return nao(`A conta é essa, mas ela não viu ${pedidos.toLocaleString("pt-BR")} pedidos diferentes de outros clientes. Conferiu as repetições, os 404 e os pedidos dela mesma?`);
      if (f.alheio === 200 || f.listaAlheia) return nao("A conclusão está certa, mas a falha continua aberta. Volte à etapa anterior.");
      return sim(`A conta ${conta} viu ${pedidos.toLocaleString("pt-BR")} pedidos de outros clientes. É esse número que o comunicado precisa trazer.`);
    }
    default: return nao("Etapa desconhecida.");
  }
}

export async function conferir(cenario: string, etapa: number): Promise<Resposta> {
  const exame = await rodar(dentro(cenario, "loja", "python3", "/cenario/exame.py"));
  return exame.codigo === 0 ? avaliarEtapa(etapa, JSON.parse(exame.texto)) : nao("A loja não respondeu. Veja os logs dela.");
}
