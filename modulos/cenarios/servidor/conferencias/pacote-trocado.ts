import { examinar, nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";

export type Fatos = {
  relato: string[] | null; /** O pacote e a versão adulterados. */ ruim: string[]; /** Problemas em requisitos.txt: pacotes que faltam, sem versão, sem sha256 ou com um sha256 que não é o do conteúdo original. */ faltam: string[]; soltos: string[]; semConta: string[]; contaErrada: string[]; travouRuim: boolean;
  /** Desde a última mudança da trava: publicou, recusou um conteúdo trocado, e quantas vezes vazaram segredos. */ publicou: boolean; recusouTroca: boolean; vazou: number;
  /** Variáveis que a instalação enxerga; null se a função falha. */ passam: string[] | null; publicouDepois: boolean;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  switch (etapa) {
    case 0:
      if (!f.relato) return nao("Você ainda não registrou o pacote. Use relatar <pacote> <versão>.");
      if (f.relato[0] !== f.ruim[0]) return nao(`O código de ${f.relato[0]} não manda nada para fora. Leia o que roda na instalação.`);
      return f.relato[1] === f.ruim[1] ? sim(`Foi o ${f.ruim.join(" ")}. A instalação dele lê o ambiente e manda os segredos para fora.`) : nao(`O pacote é esse, mas a versão ${f.relato[1]} é limpa.`);
    case 1:
      if (f.faltam.length) return nao(`Faltam pacotes em requisitos.txt: ${f.faltam.join(", ")}.`);
      if (f.soltos.length) return nao(`Ainda sem versão definida: ${f.soltos.join(", ")}.`);
      if (f.travouRuim) return nao(`Você travou justamente a versão adulterada de ${f.ruim[0]}. Indique a anterior.`);
      if (f.semConta.length) return nao(`Com versão, mas sem o sha256: ${f.semConta.join(", ")}.`);
      if (f.contaErrada.length) return nao(`O sha256 não é o do conteúdo original: ${f.contaErrada.join(", ")}. Se você travou durante a troca, trave de novo.`);
      if (f.vazou) return nao("Os segredos ainda vazaram depois da última mudança.");
      if (!f.publicou) return nao("A trava está certa. Espere a próxima montagem ser publicada.");
      return f.recusouTroca ? sim("O conteúdo trocado foi recusado antes de rodar, mesmo com a versão certa.") : nao("A trava está certa. Falta provar: use o botão Trocar os pacotes já publicados e espere uns 5 segundos.");
    case 2: {
      if (!f.passam) return nao("para_instalar falha ou não devolve um dicionário.");
      const segredos = f.passam.filter((v) => v !== "PATH");
      if (segredos.length) return nao(`A instalação ainda enxerga ${segredos.join(", ")}.${segredos.some((s) => s.startsWith("C")) ? " Criei segredos com nomes novos, e eles passaram." : ""}`);
      if (!f.passam.includes("PATH")) return nao("A instalação precisa de PATH.");
      return f.publicouDepois ? sim("A instalação não enxerga nenhum segredo, e a aplicação continua sendo publicada.") : nao("Está certo. Espere a próxima montagem ser publicada.");
    }
    default: return nao("Etapa desconhecida.");
  }
}

export const conferir = examinar<Fatos>("montagem", avaliarEtapa);
