import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";
import type { Estado } from "@/modulos/cenarios/servidor/estado";

export type Resposta = { passou: boolean; texto: string };
export type Banco = { maquina: boolean; /** null: o PostgreSQL não respondeu. */ papel: "primario" | "replica" | null; recebendo: boolean };
export type Fatos = { primario: Banco; replica: Banco; loja: { servidor: string; idade: number } | null };

const DOIS = "Há dois primários: as duas máquinas aceitam escrita, e cada uma tem um histórico diferente. Pare o PostgreSQL da máquina primario com pg_ctl stop -m fast e refaça-o como réplica com pg_rewind.";

/** Uma regra por etapa, na ordem de cenarios.ts. Decide só pelo estado real das máquinas. */
export function avaliarEtapa(etapa: number, { primario: p, replica: r, loja }: Fatos): Resposta {
  const sim = (texto: string) => ({ passou: true, texto }), nao = (texto: string) => ({ passou: false, texto });
  const gravandoNaReplica = loja?.servidor === "replica" && loja.idade <= 5;
  if (p.papel === "primario" && r.papel === "primario") return nao(DOIS);
  switch (etapa) {
    case 0:
      if (!r.maquina || !r.papel) return nao("A réplica não responde. Veja os logs dela.");
      if (r.papel === "primario") return nao("A réplica já foi promovida. Apague o cenário e suba de novo para ver a replicação original.");
      return r.recebendo ? sim("A réplica recebe o WAL do primário, de forma assíncrona.") : nao("A réplica está de pé, mas não recebe o WAL. O primário está ligado?");
    case 1:
      if (!p.maquina) return sim("A máquina primária está desligada, sem parada limpa.");
      return nao(p.papel ? "A máquina primária continua ligada. Use o botão Derrubar." : "O PostgreSQL parou, mas a máquina continua ligada. Use o botão Derrubar para simular a queda inteira.");
    case 2:
      if (r.papel !== "primario") return nao(r.papel ? "A réplica ainda está em recuperação: só aceita leitura." : "A réplica não responde. Veja os logs dela.");
      return gravandoNaReplica ? sim("A réplica foi promovida, e a loja já grava nela.") : nao("A réplica aceita escrita, mas a loja ainda não gravou nela. Espere alguns segundos e confira os logs da loja.");
    case 3:
      if (r.papel !== "primario") return nao("A nova primária, na máquina replica, não está aceitando escrita.");
      if (!p.maquina) return nao("A máquina primario está desligada. Use o botão Religar.");
      if (!p.papel) return nao("A máquina voltou, mas o PostgreSQL dela está desligado. Refaça-o com pg_rewind antes de ligá-lo.");
      if (!p.recebendo) return nao("O servidor antigo está em modo réplica, mas não recebe o WAL do novo. Confira primary_conninfo e os logs dele.");
      return gravandoNaReplica ? sim("O antigo primário é réplica do novo, e só uma máquina aceita escrita.") : nao("As máquinas estão certas, mas a loja ainda não voltou a gravar. Espere alguns segundos.");
    default: return nao("Etapa desconhecida.");
  }
}

const SQL = "SELECT pg_is_in_recovery(), EXISTS (SELECT FROM pg_stat_wal_receiver WHERE status = 'streaming')";

async function banco(cenario: string, servico: string, estado: Estado): Promise<Banco> {
  const maquina = estado.servicos[servico] === "ligada";
  if (!maquina) return { maquina, papel: null, recebendo: false };
  const { codigo, texto } = await rodar(dentro(cenario, servico, "psql", "-d", "postgres", "-XAtc", SQL));
  const [recuperando, recebendo] = texto.trim().split("|");
  return { maquina, papel: codigo !== 0 ? null : recuperando === "t" ? "replica" : "primario", recebendo: recebendo === "t" };
}

export async function conferir(cenario: string, etapa: number, estado: Estado): Promise<Resposta> {
  const [primario, replica, ultimo] = await Promise.all([
    banco(cenario, "primario", estado), banco(cenario, "replica", estado),
    rodar(dentro(cenario, "loja", "bash", "-c", "tail -n1 /loja/confirmados; date +%s")),
  ]);
  const m = /^\d+ (\w+) (\d+)\n(\d+)/.exec(ultimo.texto);
  const resposta = avaliarEtapa(etapa, { primario, replica, loja: m ? { servidor: m[1]!, idade: Number(m[3]) - Number(m[2]) } : null });
  if (etapa !== 3 || !resposta.passou) return resposta;
  const perdidos = await rodar(dentro(cenario, "loja", "bash", "/cenario/perdidos.sh"));
  const n = Number(perdidos.texto.trim() || NaN);
  if (Number.isNaN(n)) return resposta;
  return { passou: true, texto: `${resposta.texto} ${n === 0 ? "Desta vez nenhum pedido confirmado sumiu, mas a replicação assíncrona não garante isso." : `${n} ${n === 1 ? "pedido confirmado à loja não existe" : "pedidos confirmados à loja não existem"} mais no banco.`}` };
}
