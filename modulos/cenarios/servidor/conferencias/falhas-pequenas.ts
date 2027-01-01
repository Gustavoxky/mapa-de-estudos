import { examinar, nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";

export type Fatos = {
  /** Por onde quem entrou na gestão virou gestor. */ entradas: string[]; /** Os caminhos que um ataque de verdade ainda percorre. */ caminhos: string[][]; corrigidas: string[]; /** Convites novos e a troca de nome. */ funciona: boolean;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  switch (etapa) {
    case 0: return f.entradas.includes("convite") ? sim("Três falhas de gravidade baixa, em sequência, deram o papel de gestor a uma conta comum.") : nao("Ninguém entrou na gestão com um convite antigo.");
    case 1: return f.entradas.includes("perfil") ? sim("Uma edição de perfil bastou. Este caminho não depende de nenhum dos outros achados.") : nao("Ninguém entrou na gestão sem passar por um convite.");
    case 2:
      if (f.caminhos.length) return nao(`Ataquei o portal e ainda virei gestor por aqui: ${f.caminhos[0]!.join(", depois ")}.`);
      if (!f.funciona) return nao("A troca de nome ou os convites novos deixaram de funcionar.");
      return f.corrigidas.length <= 2 ? sim(`Com ${f.corrigidas.join(" e ")}, nenhum caminho chega à gestão.`) : nao(`Nenhum caminho sobrou, mas com ${f.corrigidas.length} correções. Duas bastam: use desfazer.`);
    default: return nao("Etapa desconhecida.");
  }
}

export const conferir = examinar<Fatos>("portal", avaliarEtapa);
