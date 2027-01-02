import { LER_LOJA, lerLoja, nao, sim, type Loja, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { compose, dentro, rodar } from "@/modulos/cenarios/servidor/docker";
import type { Estado } from "@/modulos/cenarios/servidor/estado";

export type Fatos = {
  loja: Loja; /** A loja já foi recusada alguma vez. */ faltou: boolean; /** Sessões abertas de cada papel. */ relatorio: number; painel: number;
  /** Limite de conexões do papel relatorio; -1 é sem limite. */ limite: number; /** Segundos até o banco encerrar uma transação parada desse papel; 0 é nunca. */ prazo: number;
  /** Segundos desde o último relatório que deu certo. */ ultimoRelatorio: number; painelEstreou: boolean; reservadas: number; lojaUsaReserva: boolean; limitePainel: number;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const parada = "A loja não está gravando pedidos. Veja o erro nos logs dela.";
  switch (etapa) {
    case 0:
      if (!f.faltou) return nao("Ainda há conexões livres. Espere uns 15 segundos e acompanhe os logs da loja.");
      return f.loja === "atende" ? sim("A loja voltou a gravar. Aproveite: o vazamento continua.") : nao(`${parada} O papel relatorio tem ${f.relatorio} sessões abertas.`);
    case 1:
      if (f.limite < 0) return nao("O papel relatorio ainda pode abrir quantas conexões quiser.");
      if (f.limite < 1 || f.limite > 20) return nao(`O limite do papel relatorio é ${f.limite}. ${f.limite < 1 ? "Assim ele não funciona." : "Sobra pouco para os outros."}`);
      if (f.prazo <= 0 || f.prazo > 60) return nao("O banco ainda não encerra, em até um minuto, as transações paradas desse papel.");
      if (f.relatorio > f.limite) return nao(`Há ${f.relatorio} sessões dele abertas, de antes do limite. As regras só valem para sessões novas.`);
      if (f.loja !== "atende") return nao(parada);
      return f.ultimoRelatorio <= f.prazo + 15 ? sim("O relatório continua vazando, mas só dentro do espaço dele. A loja não percebe.") : nao("A loja está bem, mas nenhum relatório dá certo há um tempo. Se as sessões antigas ainda estão abertas, encerre-as.");
    case 2:
      if (!f.painelEstreou) return nao("O painel ainda não estreou. Use o botão Estrear o painel novo.");
      if (f.limitePainel >= 0) return nao("Você limitou o papel painel. Isso resolve este caso, mas não o próximo. Retire o limite, com CONNECTION LIMIT -1, e proteja a loja.");
      if (f.reservadas < 1) return nao("Nenhuma conexão está reservada. Se você já mudou o parâmetro, falta reiniciar o banco.");
      if (!f.lojaUsaReserva) return nao("Há conexões reservadas, mas o papel loja não tem direito a elas.");
      if (f.painel < 5) return nao("O painel ainda não ocupou o banco. Espere alguns segundos.");
      return f.loja === "atende" ? sim(`O painel segura ${f.painel} conexões, não há mais lugar para ninguém, e a loja continua gravando.`) : nao(parada);
    default: return nao("Etapa desconhecida.");
  }
}

/** Nas outras causas do mesmo alerta, basta a loja gravar depois que o problema apareceu: quem exige que dure é o plantão. */
export function avaliarVariante({ loja, agiu }: { loja: Loja; agiu: boolean }): Resposta {
  if (!agiu) return nao("O problema ainda não apareceu. Espere alguns segundos.");
  return loja === "atende" ? sim("A loja voltou a gravar.") : nao("A loja não está gravando pedidos.");
}

/** O prazo do papel vem do que foi definido para ele; sem isso, vale o do banco. */
const SQL = `SELECT (SELECT count(*) FROM pg_stat_activity WHERE usename = 'relatorio'), (SELECT count(*) FROM pg_stat_activity WHERE usename = 'painel'), (SELECT rolconnlimit FROM pg_roles WHERE rolname = 'relatorio'),
  (SELECT extract(epoch FROM (CASE WHEN v ~ '^\\d+$' THEN v || 'ms' ELSE v END)::interval) FROM (SELECT coalesce((SELECT split_part(c, '=', 2) FROM pg_db_role_setting s, unnest(setconfig) c WHERE setrole = 'relatorio'::regrole
    AND c LIKE 'idle_in_transaction_session_timeout=%' ORDER BY setdatabase DESC LIMIT 1), current_setting('idle_in_transaction_session_timeout')) AS v) t),
  current_setting('reserved_connections'), pg_has_role('loja', 'pg_use_reserved_connections', 'usage'), (SELECT rolconnlimit FROM pg_roles WHERE rolname = 'painel')`;

export async function conferir(cenario: string, etapa: number, { variante }: Pick<Estado, "variante">): Promise<Resposta> {
  if (variante) {
    const [loja, erro, trava] = await Promise.all([rodar(dentro(cenario, "loja", ...LER_LOJA)), rodar(dentro(cenario, "loja", "grep", "-qm1", "erro", "/loja/eventos")), rodar(compose(cenario, "exec", "-T", "relatorio", "test", "-e", "/estado/agiu"))]);
    return avaliarVariante({ loja: lerLoja(loja.texto), agiu: (variante === "b" ? trava : erro).codigo === 0 });
  }
  const [banco, loja, faltou, relatorio] = await Promise.all([
    rodar(dentro(cenario, "banco", "psql", "-XAtc", SQL)), rodar(dentro(cenario, "loja", ...LER_LOJA)), rodar(dentro(cenario, "loja", "grep", "-qm1", "erro", "/loja/eventos")),
    rodar(compose(cenario, "exec", "-T", "relatorio", "sh", "-c", "tail -n1 /estado/eventos; date +%s; test -e /estado/painel && echo sim || echo nao")),
  ]);
  if (relatorio.codigo !== 0) return nao("O relatório ainda não respondeu. Espere alguns segundos.");
  if (banco.codigo !== 0) return nao("O banco não respondeu. Se ele está reiniciando, espere; se as conexões de superusuário acabaram, feche os psql abertos.");
  const [doRelatorio, doPainel, limite, prazo, reservadas, usa, limitePainel] = banco.texto.trim().split("|"), [ultimo, agora, estreou] = relatorio.texto.trim().split("\n");
  return avaliarEtapa(etapa, {
    loja: lerLoja(loja.texto), faltou: faltou.codigo === 0, relatorio: Number(doRelatorio), painel: Number(doPainel), limite: Number(limite), prazo: Number(prazo),
    ultimoRelatorio: Number(agora) - Number(ultimo), painelEstreou: estreou === "sim", reservadas: Number(reservadas), lojaUsaReserva: usa === "t", limitePainel: Number(limitePainel),
  });
}
