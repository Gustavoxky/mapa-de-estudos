import { nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";

export type Fatos = { /** Por segundo: hora, pedidos certos, com erro e consultas ao banco. */ contas: [number, number, number, number][]; agora: number; /** Hora do último ajuste. */ ajuste: number | null };

const VIRADA = 20;
export function avaliarEtapa(etapa: number, { contas, agora, ajuste }: Fatos): Resposta {
  const entre = (de: number, ate: number) => contas.filter(([h]) => h >= de && h < ate).reduce((s, [, c, e, q]) => ({ certos: s.certos + c, erros: s.erros + e, consultas: s.consultas + q }), { certos: 0, erros: 0, consultas: 0 });
  const porcento = ({ certos, erros }: { certos: number; erros: number }) => (certos + erros ? Math.floor((100 * certos) / (certos + erros)) : 0);
  /** A última virada que já tem `s` segundos anotados. */
  const virada = (s: number) => Math.floor((agora - s - 1) / VIRADA) * VIRADA;
  switch (etapa) {
    case 0: {
      const v = virada(8), p = porcento(entre(v + 4, v + 8));
      if (!contas.length || contas[0]![0] >= v) return nao("O cache ainda está cheio. Espere a primeira virada, em alguns segundos.");
      return p < 60 ? sim(`Oito segundos depois da virada, só ${p}% dos pedidos dão certo, e o banco está ocupado com respostas que ninguém espera mais.`) : nao(`Na última virada, ${p}% dos pedidos já davam certo depois de alguns segundos.`);
    }
    case 1: {
      const v = virada(13);
      if (ajuste === null) return nao("A loja ainda está com os ajustes originais.");
      if (v <= ajuste) return nao(`Espere a próxima virada completar. Faltam uns ${Math.floor(ajuste / VIRADA) * VIRADA + VIRADA + 14 - agora} segundos.`);
      const p = porcento(entre(v + 8, v + 13));
      return p >= 98 ? sim("Oito segundos depois da virada, o cache já está cheio de novo.") : nao(`Oito segundos depois da última virada, só ${p}% dos pedidos davam certo. Se você acabou de ajustar, a fila antiga do banco ainda atrapalha: espere mais uma virada.`);
    }
    case 2: {
      const v = virada(VIRADA - 2);
      if (ajuste === null) return nao("A loja ainda está com os ajustes originais.");
      if (v <= ajuste) return nao(`Espere uma virada inteira depois do ajuste. Faltam uns ${Math.floor(ajuste / VIRADA) * VIRADA + 2 * VIRADA - 1 - agora} segundos.`);
      const r = entre(v, v + VIRADA - 2);
      if (r.erros) return nao(`Na última virada, ${r.erros} pedidos ainda deram erro.`);
      return r.consultas >= 30 ? sim(`A virada passou com ${r.certos} pedidos certos e nenhum erro, e o banco fez só ${r.consultas} consultas.`) : nao("Ninguém viu erro, mas quase nenhum preço foi atualizado.");
    }
    default: return nao("Etapa desconhecida.");
  }
}

export async function conferir(cenario: string, etapa: number): Promise<Resposta> {
  const exame = await rodar(dentro(cenario, "loja", "python3", "/cenario/exame.py"));
  return exame.codigo === 0 ? avaliarEtapa(etapa, JSON.parse(exame.texto)) : nao("A loja não respondeu. Espere alguns segundos.");
}
