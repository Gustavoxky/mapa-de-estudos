import { LER_LOJA, lerLoja, nao, sim, type Loja, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";

export type Fatos = {
  loja: Loja; /** O PostgreSQL já parou por falta de espaço desde que o cenário subiu. */ caiu: boolean; responde: boolean;
  disco: number; wal: number; /** Slots que ninguém lê e que ainda retêm WAL. */ parados: number; limite: boolean;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const desligado = "O PostgreSQL está desligado. Libere espaço e use ligar; se ele não subir, leia as últimas linhas do log que o comando mostra.";
  const semLoja = "O banco responde, mas a loja ainda não grava. Se você o ligou fechado, pare-o com pg_ctl stop -m fast e ligue de novo.";
  switch (etapa) {
    case 0: return f.caiu ? sim("O PostgreSQL não conseguiu criar o próximo arquivo de WAL e parou.") : nao(`O banco ainda funciona, com o disco em ${f.disco}%. Use o botão Pico de vendas, ou espere.`);
    case 1:
      if (!f.caiu) return nao("O banco ainda não parou. Faça a primeira etapa antes.");
      return f.responde ? sim(`O PostgreSQL se recuperou e responde. O disco está em ${f.disco}%.`) : nao(desligado);
    case 2:
      if (!f.responde) return nao(desligado);
      if (f.parados) return nao("Ainda há um slot que ninguém lê retendo WAL. Procure active = f em pg_replication_slots.");
      if (f.wal > 130) return nao(`Nenhum slot retém WAL, mas o pg_wal ainda ocupa ${f.wal} MB. Os arquivos só saem no próximo checkpoint.`);
      return f.loja === "atende" ? sim(`O pg_wal caiu para ${f.wal} MB, o disco está em ${f.disco}%, e a loja grava.`) : nao(semLoja);
    case 3:
      if (!f.responde) return nao(desligado);
      if (!f.limite) return nao("Um slot esquecido ainda pode encher o disco: nenhum limite está em vigor. Se você usou ALTER SYSTEM, falta recarregar a configuração.");
      return f.loja === "atende" ? sim("Agora um consumidor desligado perde o slot dele em vez de derrubar o banco.") : nao(semLoja);
    default: return nao("Etapa desconhecida.");
  }
}

const MAQUINA = "df --output=pcent /dados | tail -n1 | tr -dc 0-9; echo; du -sm $PGDATA/pg_wal | cut -f1; grep -c 'No space left on device' /tmp/log || true";
const SQL = `SELECT (SELECT count(*) FROM pg_replication_slots WHERE NOT active AND wal_status <> 'lost'),
  current_setting('max_slot_wal_keep_size') <> '-1' OR current_setting('idle_replication_slot_timeout') <> '0'`;

export async function conferir(cenario: string, etapa: number): Promise<Resposta> {
  const [maquina, banco, loja] = await Promise.all([
    rodar(dentro(cenario, "banco", "bash", "-c", MAQUINA)), rodar(dentro(cenario, "banco", "psql", "-XAtc", SQL)), rodar(dentro(cenario, "loja", ...LER_LOJA)),
  ]);
  if (maquina.codigo !== 0) return nao("A máquina do banco não respondeu. Apague o cenário e suba de novo.");
  const [disco, wal, faltas] = maquina.texto.trim().split("\n").map(Number), [parados, limite] = banco.texto.trim().split("|");
  return avaliarEtapa(etapa, { loja: lerLoja(loja.texto), caiu: faltas! > 0, responde: banco.codigo === 0, disco: disco!, wal: wal!, parados: Number(parados), limite: limite === "t" });
}
