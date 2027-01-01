import { examinar, nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";

export type Fatos = {
  relato: number | null; /** O último dia com cópia inteira. */ certa: number;
  /** copiar.sh, rodado agora: terminou bem, a cópia restaura igual, inclui uma tabela recém-criada. */ saiu: boolean; boa: boolean; nova: boolean; /** Sem banco, ele termina com erro e não deixa o arquivo. */ avisa: boolean; limpa: boolean;
  /** O que provar.sh respondeu a cada cópia; null se ele não existe. */ provas: Record<string, boolean> | null; /** provar.sh mudou a loja ou deixou um banco para trás. */ mexeu: boolean;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  switch (etapa) {
    case 0:
      if (f.relato === null) return nao("Você ainda não registrou o dia. Use relatar <dia>.");
      return f.relato === f.certa ? sim(`A do dia ${f.certa} é a última que restaura inteira. Todas as seguintes diziam ok.`) : nao(f.relato > f.certa ? `A cópia do dia ${f.relato} não restaura inteira.` : `A do dia ${f.relato} serve, mas há uma mais recente.`);
    case 1:
      if (!f.boa) return nao(f.saiu ? "Rodei copiar.sh: ele terminou sem erro, e a cópia não restaura igual ao banco." : "copiar.sh agora avisa que falhou, mas ainda não consegue copiar tudo.");
      if (!f.nova) return nao("A cópia está completa hoje. Criei uma tabela nova, e ela ficou de fora ou derrubou a cópia.");
      if (!f.avisa) return nao("Rodei copiar.sh sem acesso ao banco, e ele terminou como se tivesse dado certo.");
      return f.limpa ? sim("A cópia restaura igual, inclui tabelas novas, e uma falha não se disfarça mais de sucesso.") : nao("Sem acesso ao banco, copiar.sh avisa, mas deixa um arquivo que parece uma cópia.");
    case 2: {
      if (!f.provas) return nao("Ainda não existe /dados/provar.sh.");
      if (!f.provas.boa) return nao("provar.sh recusou uma cópia boa.");
      const passou = Object.keys(f.provas).find((c) => c !== "boa" && f.provas![c]);
      if (passou) return nao(`provar.sh aprovou uma cópia ruim: ${passou.replace("sem-pagamentos", "sem nenhuma linha em pagamentos")}.`);
      return f.mexeu ? nao("provar.sh acerta, mas mexeu no banco da loja ou deixou um banco para trás.") : sim("provar.sh aprova a cópia boa, recusa as quatro ruins e não deixa nada para trás.");
    }
    default: return nao("Etapa desconhecida.");
  }
}

export const conferir = examinar<Fatos>("banco", avaliarEtapa, ["bash", "/cenario/exame.sh"]);
