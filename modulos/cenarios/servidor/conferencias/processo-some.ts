import { nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";
import type { Estado } from "@/modulos/cenarios/servidor/estado";

export type Fatos = {
  /** Quantas vezes o kernel encerrou alguém por falta de memória. */ mortes: number; /** MB em uso no último retrato. */ retrato: number; /** Há quantos segundos o processo atual vive, quantos MB cresceu nos últimos 15 e quantos ocupa. */ vida: number; cresceu: number; memoria: number;
  /** Horas da última publicação e da última mudança de desligar.py. */ publicou: number | null; desligar: number; agora: number; mortesPublicando: number;
  /** Horas dos pedidos perdidos nos últimos tempos, e se a loja recebeu recibo agora há pouco. */ perdidos: number[]; recebe: boolean;
};

/** MB em 15 segundos. O vazamento passa de 30; um cache com limite oscila até uns 7 enquanto enche. */
const VAZA = 12;

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  switch (etapa) {
    case 0:
      if (!f.mortes) return nao(`O processo ainda não sumiu. Ele ocupa ${Math.round(f.memoria)} dos 96 MB.`);
      if (!f.retrato) return nao("O kernel já encerrou o processo por falta de memória. Falta o retrato que mostra quem a segura.");
      return f.retrato >= 20 ? sim(`O kernel encerrou o processo por falta de memória, e o retrato mostra ${Math.round(f.retrato)} MB presos.`) : nao(`O retrato foi tirado cedo, com só ${Math.round(f.retrato)} MB em uso. Espere o processo crescer e tire outro.`);
    case 1:
      if (f.vida < 25) return nao(`O processo atual tem ${f.vida} segundos de vida. Espere chegar a 25.`);
      if (f.cresceu >= VAZA) return nao(`A memória cresceu ${Math.round(f.cresceu)} MB nos últimos 15 segundos. Se já corrigiu o código, falta reiniciar o processo.`);
      return f.recebe ? sim(`O processo está estável, com ${Math.round(f.memoria)} MB, e a loja recebe os recibos.`) : nao("A memória está estável, mas a loja não recebe recibos.");
    case 2: {
      if (f.publicou === null || f.publicou <= f.desligar) return nao("Falta uma publicação depois da última mudança de /app/desligar.py. Use o botão Publicar de novo.");
      if (f.agora - f.publicou < 8) return nao("A publicação acabou de acontecer. Espere alguns segundos.");
      const perdidos = f.perdidos.filter((h) => h >= f.publicou! - 1 && h <= f.publicou! + 12).length;
      if (f.mortesPublicando) return nao("O processo voltou a morrer por falta de memória depois da publicação. Estanque o vazamento e publique de novo.");
      if (perdidos) return nao(`A publicação perdeu ${perdidos} ${perdidos === 1 ? "pedido" : "pedidos"} em andamento.`);
      return f.recebe ? sim("O processo terminou o que tinha começado, saiu, e nenhum pedido se perdeu.") : nao("Nenhum pedido se perdeu, mas a loja não recebe recibos agora.");
    }
    default: return nao("Etapa desconhecida.");
  }
}

const JANELA = 25;
/** O maior tempo, em segundos, que a loja passou sem recibo na janela. `horas` são as dos recibos que chegaram, em ordem. */
export function maiorPausa(horas: number[], agora: number): number {
  const inicio = agora - JANELA, todas = [inicio, ...horas.filter((h) => h >= inicio), agora];
  return Math.max(...todas.slice(1).map((h, i) => h - todas[i]!));
}
/** Nas outras causas do mesmo alerta: nem reinícios, nem memória crescendo, nem pausas. */
export function avaliarVariante({ vida, cresceu, pausa }: Pick<Fatos, "vida" | "cresceu"> & { pausa: number }): Resposta {
  if (vida < JANELA) return nao(`O processo atual tem ${vida} segundos de vida.`);
  if (cresceu >= VAZA) return nao("A memória do processo está crescendo.");
  return pausa <= 3 ? sim("O serviço está estável, e a loja recebe os recibos.") : nao(`A loja ficou ${pausa} segundos sem recibos há pouco.`);
}

export async function conferir(cenario: string, etapa: number, { variante }: Pick<Estado, "variante">): Promise<Resposta> {
  const [exame, loja] = await Promise.all([rodar(dentro(cenario, "recibos", "python3", "/cenario/exame.py")), rodar(dentro(cenario, "loja", "sh", "-c", "grep perdido /loja/pedidos | tail -n 500; echo =; grep ok /loja/pedidos | tail -n 1; date +%s; echo =; tail -n 1000 /loja/pedidos | grep ok | cut -d' ' -f1 | uniq"))]);
  if (exame.codigo !== 0 || loja.codigo !== 0) return nao("Uma das máquinas não respondeu. Espere alguns segundos.");
  const [perdidos, fim, horas] = loja.texto.split("=\n"), [ultimo, agora] = fim!.trim().split("\n");
  if (variante) return avaliarVariante({ ...JSON.parse(exame.texto), pausa: maiorPausa(horas!.trim().split("\n").map(Number), Number(agora)) });
  return avaliarEtapa(etapa, { ...JSON.parse(exame.texto), perdidos: perdidos!.split("\n").filter(Boolean).map((l) => Number(l.split(" ")[0])), recebe: Number(agora) - Number(ultimo?.split(" ")[0]) <= 3 });
}
