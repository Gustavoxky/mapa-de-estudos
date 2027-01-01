import { examinar, nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";

export type Fatos = {
  relato: string[] | null; /** A versão e a categoria que pioraram. */ certo: string[]; /** Categorias que o interpretador não entende em cada versão. */ errosAntiga: string[]; errosNova: string[]; /** Ele tira uma categoria de um texto que não tem. */ inventa: boolean;
  /** Chamados desde a última mudança, e a fração certa deles. */ vistos: number; acerto: number; modelo: string; reserva: string; ajustou: number; /** Horas dos chamados que ficaram sem triagem. */ semResposta: number[]; /** Quem respondeu por último. */ versao: string | null; agora: number;
};

const APELIDO = "triagem-atual";
export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const naoEntende = f.errosAntiga.length ? nao(`O interpretador não entende mais a versão antiga, em ${f.errosAntiga.join(", ")}.`) : f.errosNova.length ? nao(`A versão nova ainda não é entendida em ${f.errosNova.join(", ")}.`)
    : f.inventa ? nao("Para uma resposta sem nenhuma categoria conhecida, o interpretador deveria dar erro, e ele devolve alguma coisa.") : null;
  switch (etapa) {
    case 0: {
      if (!f.relato) return nao("Você ainda não registrou a conclusão. Use relatar <modelo> <categoria>.");
      const [modelo, categoria] = f.relato;
      if (modelo === APELIDO) return nao("triagem-atual é só o apelido. Qual versão respondeu?");
      return modelo === f.certo[0] && categoria === f.certo[1] ? sim(`A ${modelo} perdeu quase todos os chamados de ${categoria}, e a média geral quase escondeu isso.`) : nao(`Não é ${categoria} na ${modelo}. Calcule o acerto de cada par de versão e categoria.`);
    }
    case 1:
      if (naoEntende) return naoEntende;
      if (f.vistos < 25) return nao("O interpretador passou nas provas. Espere alguns segundos para medir os chamados reais.");
      return f.acerto >= 0.85 ? sim(`O interpretador entende as duas versões, e ${Math.round(f.acerto * 100)}% dos chamados reais vão para a categoria certa.`) : nao(`As provas passam, mas só ${Math.round(f.acerto * 100)}% dos chamados reais estão certos.`);
    case 2: {
      if (f.modelo === APELIDO) return nao("O assistente ainda pede o apelido. O provedor pode trocar a versão sem avisar.");
      if (f.reserva === "nenhuma" || f.reserva === f.modelo) return nao("Não há uma reserva diferente do modelo principal.");
      if (f.reserva === APELIDO) return nao("A reserva é o apelido, que pode apontar para a versão aposentada. Escolha uma versão pelo nome.");
      if (naoEntende) return naoEntende;
      const falhas = f.semResposta.filter((h) => h > f.ajustou + 2).length;
      if (falhas) return nao(`${falhas} ${falhas === 1 ? "chamado ficou" : "chamados ficaram"} sem triagem depois do último ajuste.`);
      return f.versao === f.reserva ? sim(`A ${f.modelo} foi aposentada, e a reserva assumiu sem perder nenhum chamado.`) : nao("Os ajustes estão certos. Falta provar: use o botão Aposentar a versão em uso.");
    }
    default: return nao("Etapa desconhecida.");
  }
}

export const conferir = examinar<Fatos>("assistente", avaliarEtapa);
