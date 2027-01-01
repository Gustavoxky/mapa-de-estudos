import { examinar, nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";

export type Fatos = {
  relato: string[] | null; credencial: string; /** A foto comum, e a que redireciona dentro do site. */ comum: boolean; redireciona: boolean;
  /** Endereços que ainda levam para fora do site de fotos: direto, ou por redirecionamento. */ diretos: string[]; saltos: string[]; /** Pedidos feitos em um redirecionamento sem fim. */ volta: number;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const direto = !f.comum ? nao("A loja não importa mais nem as fotos do parceiro.") : f.diretos.length ? nao(`Este endereço ainda leva a outra máquina: ${f.diretos[0]}`) : null;
  switch (etapa) {
    case 0:
      if (!f.relato) return nao("Você ainda não registrou a credencial. Use relatar <credencial>.");
      return f.relato[0] === f.credencial ? sim("A credencial é essa. O pedido saiu da loja, que está dentro da rede.") : nao("A credencial registrada não é a do serviço interno.");
    case 1: return direto ?? sim("Nenhum endereço direto leva a outra máquina, e as fotos continuam chegando.");
    case 2:
      if (direto) return direto;
      if (f.saltos.length) return nao(`Um redirecionamento ainda sai do site de fotos, a partir de ${f.saltos[0]}.`);
      if (!f.redireciona) return nao("/cadeira-antiga redireciona para outra foto do mesmo site e deixou de funcionar.");
      return f.volta <= 10 ? sim("Cada salto é conferido, e um redirecionamento sem fim para sozinho.") : nao("Um redirecionamento sem fim prende a loja: limite o número de saltos.");
    default: return nao("Etapa desconhecida.");
  }
}

export const conferir = examinar<Fatos>("loja", avaliarEtapa);
