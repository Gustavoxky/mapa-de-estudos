import { LER_LOJA, lerLoja, nao, sim, type Loja, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";

export type Fatos = {
  loja: Loja; /** Alguém espera a trava exclusiva da tabela. */ esperando: boolean; coluna: boolean;
  /** Linhas em que a coluna não corresponde ao valor; null se não deu para contar. */ erradas: number | null; obrigatoria: "nao" | "sem-validar" | "sim"; falhas: number;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const parada = "A loja não está atendendo. Veja os logs dela e quem espera por trava no banco.";
  switch (etapa) {
    case 0:
      if (f.coluna && !f.esperando) return nao("A coluna já existe, e a migração não está esperando. Para ver a parada, apague o cenário e suba de novo.");
      if (!f.esperando) return nao("Nenhum ALTER TABLE espera a trava da tabela. Rode a migração na máquina deploy e deixe-a esperando.");
      return f.loja === "atende" ? nao("A migração espera a trava. Aguarde alguns segundos: a loja vai parar.") : sim("A migração espera o relatório, e toda consulta nova espera a migração. A loja parou.");
    case 1:
      if (f.esperando) return nao("Ainda há um comando esperando a trava exclusiva, e ele segura a fila inteira.");
      return f.loja === "atende" ? sim("A fila andou, e a loja voltou a atender.") : nao(parada);
    case 2:
      if (!f.coluna) return nao(f.esperando ? "A migração está esperando a trava de novo, e a loja para com ela. Use lock_timeout." : "A coluna valor_centavos ainda não existe.");
      return f.loja === "atende" ? sim("A coluna existe, e a loja atende.") : nao(parada);
    case 3:
      if (!f.coluna) return nao("A coluna valor_centavos ainda não existe.");
      if (f.loja !== "atende") return nao(`${parada} Se o erro fala em not-null, os pedidos novos estão chegando sem a coluna.`);
      if (f.erradas === null) return nao("Não consegui contar as linhas agora. Espere a carga diminuir e confira de novo.");
      if (f.erradas > 0) return nao(`${f.erradas.toLocaleString("pt-BR")} linhas ainda não têm valor_centavos igual a valor × 100. Se o número volta a crescer, os pedidos novos não estão sendo preenchidos.`);
      if (f.obrigatoria !== "sim") return nao(f.obrigatoria === "nao" ? "Tudo está preenchido, mas a coluna ainda aceita NULL." : "A restrição NOT NULL existe, mas falta validá-la.");
      return sim(`Tudo preenchido, validado e no ar. ${f.falhas === 0 ? "A loja não falhou nenhuma vez nos últimos 2 minutos." : `Nos últimos 2 minutos, a loja falhou ${f.falhas} ${f.falhas === 1 ? "vez" : "vezes"}.`}`);
    default: return nao("Etapa desconhecida.");
  }
}

const SQL = `SELECT
  EXISTS (SELECT FROM pg_locks WHERE NOT granted AND mode = 'AccessExclusiveLock' AND relation = 'pedidos'::regclass),
  EXISTS (SELECT FROM pg_attribute WHERE attrelid = 'pedidos'::regclass AND attname = 'valor_centavos' AND NOT attisdropped),
  coalesce((SELECT CASE WHEN c.convalidated THEN 'sim' ELSE 'sem-validar' END FROM pg_constraint c JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
    WHERE c.conrelid = 'pedidos'::regclass AND c.contype = 'n' AND a.attname = 'valor_centavos'), 'nao')`;
const ERRADAS = "SET lock_timeout = '1s'; SET statement_timeout = '12s'; SELECT count(*) FROM pedidos WHERE valor_centavos IS DISTINCT FROM valor * 100";

export async function conferir(cenario: string, etapa: number): Promise<Resposta> {
  const sql = (texto: string) => rodar(dentro(cenario, "banco", "psql", "-XqAtc", texto));
  const [banco, loja, falhas] = await Promise.all([sql(SQL), rodar(dentro(cenario, "loja", ...LER_LOJA)),
    rodar(dentro(cenario, "loja", "bash", "-c", "awk -v desde=$(($(date +%s) - 120)) '$1 >= desde && $2 == \"erro\"' /loja/eventos | wc -l"))]);
  if (banco.codigo !== 0) return nao("O banco não respondeu. Veja os logs dele.");
  const [esperando, coluna, obrigatoria] = banco.texto.trim().split("|");
  const contagem = etapa === 3 && coluna === "t" ? await sql(ERRADAS) : null;
  return avaliarEtapa(etapa, {
    loja: lerLoja(loja.texto), esperando: esperando === "t", coluna: coluna === "t", obrigatoria: obrigatoria as Fatos["obrigatoria"],
    erradas: contagem?.codigo === 0 ? Number(contagem.texto) : null, falhas: Number(falhas.texto),
  });
}
