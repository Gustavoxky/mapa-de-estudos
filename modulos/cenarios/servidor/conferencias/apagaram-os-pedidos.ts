import { LER_LOJA, lerLoja, nao, sim, type Loja, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";

export type Fatos = {
  loja: Loja; /** Pedidos não cancelados que a loja viu confirmados e não estão em produção. */ faltam: number;
  /** Desses, quantos também não estão na recuperação; null se ela não responde. */ faltamLa: number | null; /** Linhas de produção com valor diferente do original. */ errados: number;
  /** O que o papel limpeza consegue apagar sem WHERE. */ apagaPagos: boolean; apagaCancelados: boolean;
};

const n = (v: number) => v.toLocaleString("pt-BR");
export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const parada = "A loja não está gravando pedidos. Veja o erro nos logs dela.";
  switch (etapa) {
    case 0: return f.faltam > 0 ? sim(`Faltam ${n(f.faltam)} pedidos que a loja viu confirmados. Os que entraram depois estão lá.`) : nao("Nenhum pedido sumiu ainda. Use o botão Rodar a limpeza, na máquina banco.");
    case 1:
      if (f.faltamLa === null) return nao("O PostgreSQL da máquina recuperacao não responde, ou ainda não tem a tabela de pedidos.");
      return f.faltamLa === 0 ? sim("A cópia tem todos os pedidos que sumiram.")
        : nao(`Na cópia ainda faltam ${n(f.faltamLa)} dos pedidos que sumiram. ${f.faltamLa > 1000 ? "Ela parou depois do DELETE, ou no instante de outra limpeza." : "Ela parou cedo demais: são pedidos feitos pouco antes do erro."}`);
    case 2:
      if (f.faltam) return nao(`Ainda faltam ${n(f.faltam)} pedidos em produção.`);
      if (f.errados) return nao(`${n(f.errados)} pedidos voltaram com um valor diferente do original.`);
      return f.loja === "atende" ? sim("Todos os pedidos confirmados estão em produção, os antigos e os novos, e a loja não parou.") : nao(parada);
    case 3:
      if (f.apagaPagos) return nao("Testei um DELETE sem WHERE com o papel limpeza, sem confirmar: ele ainda apaga pedidos pagos.");
      if (!f.apagaCancelados) return nao("O papel limpeza não apaga mais pedidos pagos, mas também não consegue apagar os cancelados.");
      if (f.loja !== "atende") return nao(`${parada} Com RLS ligada, todo papel precisa de uma política.`);
      return f.faltam ? nao(`A proteção está certa, mas ainda faltam ${n(f.faltam)} pedidos em produção.`) : sim("Mesmo sem WHERE, a limpeza só alcança os cancelados.");
    default: return nao("Etapa desconhecida.");
  }
}

/** Roda a limpeza dentro de uma transação que é sempre desfeita, com um pedido cancelado para haver o que apagar. */
const ensaio = (where: string, contar: string) => `BEGIN; INSERT INTO pedidos VALUES (-1, 0, 'cancelado'); SET LOCAL ROLE limpeza;
  WITH d AS (DELETE FROM pedidos ${where} RETURNING situacao) SELECT count(*) FROM d WHERE situacao ${contar} 'cancelado'; ROLLBACK`;

export async function conferir(cenario: string, etapa: number): Promise<Resposta> {
  const sql = (texto: string) => rodar(dentro(cenario, "banco", "psql", "-XqAt", "-v", "ON_ERROR_STOP=1", "-c", texto));
  const [contas, loja, pagos, cancelados] = await Promise.all([
    rodar(dentro(cenario, "loja", "bash", "/cenario/faltam.sh")), rodar(dentro(cenario, "loja", ...LER_LOJA)),
    etapa === 3 ? sql(ensaio("", "<>")) : null, etapa === 3 ? sql(ensaio("WHERE situacao = 'cancelado'", "=")) : null,
  ]);
  const m = /^(\d+) (-?\d+) (\d+)$/.exec(contas.texto.trim());
  if (!m) return nao("Não consegui ler os pedidos em produção com o papel da loja. Veja os logs dela.");
  return avaliarEtapa(etapa, {
    loja: lerLoja(loja.texto), faltam: Number(m[1]), faltamLa: m[2] === "-1" ? null : Number(m[2]), errados: Number(m[3]),
    apagaPagos: pagos?.codigo === 0 && Number(pagos.texto) > 0, apagaCancelados: cancelados?.codigo === 0 && Number(cancelados.texto) > 0,
  });
}
