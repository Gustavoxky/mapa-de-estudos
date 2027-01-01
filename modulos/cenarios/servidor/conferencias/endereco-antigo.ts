import { nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";
import type { Estado } from "@/modulos/cenarios/servidor/estado";

export type Fatos = {
  agora: number; /** Para qual servidor o DNS aponta, com que validade e desde quando. */ aponta: string; ttl: number; mudou: number;
  /** De cada loja: a hora e quem atendeu, ou "-" se deu erro. */ lojas: Record<string, [number, string][]>; novoLigado: boolean;
};

const LIMITE = 8;
export function avaliarEtapa(etapa: number, { agora, aponta, ttl, mudou, lojas, novoLigado }: Fatos): Resposta {
  const nomes = Object.keys(lojas), ultimos = (loja: string, s: number) => lojas[loja]!.filter(([h]) => h > agora - s).map(([, quem]) => quem), atual = (loja: string) => lojas[loja]!.at(-1)?.[1];
  const comErro = nomes.find((l) => !ultimos(l, 3).length || ultimos(l, 3).includes("-"));
  switch (etapa) {
    case 0:
      if (aponta !== "novo") return nao("O DNS ainda aponta para o servidor antigo.");
      if (atual("loja1") !== "novo") return nao(`O DNS já mudou, mas a loja1 ainda usa a resposta que guardou. Ela vale por até ${Math.max(ttl, 40)} segundos.`);
      return sim(atual("loja2") === "novo" ? "As duas lojas chegaram ao servidor novo." : `A loja1 mudou. A loja2 continua no antigo, ${Math.round(agora - mudou)} segundos depois.`);
    case 1: {
      if (aponta !== "novo") return nao("O DNS não aponta para o servidor novo.");
      const presa = nomes.find((l) => ultimos(l, 8).includes("antigo"));
      if (presa) return nao(`A ${presa} ainda foi atendida pelo servidor antigo nos últimos 8 segundos.`);
      return comErro ? nao(`A ${comErro} não está conseguindo pagar.`) : sim("Ninguém usa mais o servidor antigo, e nenhuma loja precisou reiniciar.");
    }
    case 2: {
      if (novoLigado) return nao("O servidor novo está ligado. Quando estiver tudo preparado, use o botão Derrubar.");
      if (aponta !== "antigo") return nao("O servidor novo caiu, e o DNS ainda aponta para ele.");
      if (!nomes.some((l) => lojas[l]!.some(([h, quem]) => quem === "-" && h > mudou - 15 && h <= mudou + 1))) return nao("O registro mudou antes de o servidor cair, ou muito depois. Religue o novo, aponte para ele, espere as lojas mudarem e repita.");
      for (const l of nomes) {
        const chegou = lojas[l]!.find(([h, quem]) => h > mudou && quem === "antigo")?.[0], levou = Math.round((chegou ?? agora) - mudou);
        if (levou > LIMITE) return nao(`A ${l} ${chegou ? `levou ${levou} segundos para mudar` : `ainda não mudou, ${levou} segundos depois`}. Que resposta do DNS ela tinha guardado? Religue o novo, prepare melhor e repita.`);
        if (!chegou) return nao(`A ${l} ainda não chegou ao servidor antigo. Espere alguns segundos.`);
      }
      return comErro ? nao(`A ${comErro} ainda tem erros. Espere alguns segundos.`) : sim(`As duas lojas mudaram em até ${LIMITE} segundos depois do DNS.`);
    }
    default: return nao("Etapa desconhecida.");
  }
}

export async function conferir(cenario: string, etapa: number, estado: Estado): Promise<Resposta> {
  const exame = await rodar(dentro(cenario, "loja2", "python3", "/cenario/exame.py"));
  return exame.codigo === 0 ? avaliarEtapa(etapa, { ...JSON.parse(exame.texto), novoLigado: estado.servicos.novo === "ligada" }) : nao("A loja2 não respondeu. Espere alguns segundos.");
}
