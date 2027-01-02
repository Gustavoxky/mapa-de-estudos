import { nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";

export type Fatos = {
  /** A pior duração das últimas medidas de cada tela, em ms; null se a tela não abriu agora há pouco. */ lista: number | null; painel: number | null;
  importados: number; indiceValido: boolean; /** Linhas que precisam mudar para o autovacuum atualizar as estatísticas; null se ele está desligado na tabela. */ limites: Record<string, number | null>;
};

const LOTE = 6000, ms = (v: number) => `${v.toLocaleString("pt-BR")} ms`;
export function avaliarEtapa(etapa: number, { lista, painel, importados, indiceValido, limites }: Fatos): Resposta {
  const muda = "A loja não conseguiu medir essa tela agora. Veja os logs dela e confira de novo.";
  switch (etapa) {
    case 0:
      if (lista === null) return nao(muda);
      // o tempo sozinho não basta: em uma máquina rápida, ler a tabela inteira também é ligeiro
      if (!indiceValido) return nao(`A lista leva até ${ms(lista)}, e o plano não usa nenhum índice por cliente.`);
      if (lista >= 20) return nao(`A lista ainda leva até ${ms(lista)}. Espere alguns segundos para novas medidas, ou veja de novo o plano.`);
      return sim(`A lista abre em até ${ms(lista)}.`);
    case 1:
      if (importados < LOTE) return nao("Os pedidos de hoje ainda não chegaram. Use o botão Importar os pedidos de hoje.");
      if (painel === null) return nao(muda);
      return painel < 300 ? sim(`Com ${importados.toLocaleString("pt-BR")} pedidos de hoje, o painel abre em até ${ms(painel)}.`) : nao(`O painel leva até ${ms(painel)}. Compare as linhas esperadas com as encontradas no plano. Se já corrigiu, espere novas medidas.`);
    case 2:
      for (const [tabela, limite] of Object.entries(limites)) {
        if (limite === null) return nao(`O autovacuum está desligado na tabela ${tabela}.`);
        if (limite > LOTE) return nao(`Na tabela ${tabela}, o autovacuum só atualiza as estatísticas depois de ${Math.round(limite).toLocaleString("pt-BR")} linhas alteradas. Uma importação tem ${LOTE.toLocaleString("pt-BR")}.`);
      }
      if (painel === null) return nao(muda);
      return painel < 300 ? sim("A próxima importação já basta para o autovacuum atualizar as duas tabelas. Importe de novo, se quiser ver.") : nao(`Os ajustes estão certos, mas o painel ainda leva até ${ms(painel)}.`);
    default: return nao("Etapa desconhecida.");
  }
}

const SQL = `SELECT (SELECT count(*) FROM pedidos WHERE dia = current_date), EXISTS (SELECT FROM pg_index WHERE indrelid = 'pedidos'::regclass AND indisvalid AND indpred IS NULL AND indkey[0] = (SELECT attnum FROM pg_attribute WHERE attrelid = 'pedidos'::regclass AND attname = 'cliente')),
  (SELECT string_agg(c.relname || '=' || CASE WHEN current_setting('autovacuum')::bool AND coalesce(o.ligado, true)
      THEN (coalesce(o.minimo, current_setting('autovacuum_analyze_threshold')::float8) + coalesce(o.fator, current_setting('autovacuum_analyze_scale_factor')::float8) * greatest(c.reltuples, 0))::text ELSE 'desligado' END, ',' ORDER BY c.relname DESC)
    FROM pg_class c, LATERAL (SELECT max(option_value) FILTER (WHERE option_name = 'autovacuum_enabled')::bool AS ligado, max(option_value) FILTER (WHERE option_name = 'autovacuum_analyze_threshold')::float8 AS minimo,
      max(option_value) FILTER (WHERE option_name = 'autovacuum_analyze_scale_factor')::float8 AS fator FROM pg_options_to_table(c.reloptions)) o WHERE c.oid IN ('pedidos'::regclass, 'envios'::regclass))`;

export async function conferir(cenario: string, etapa: number): Promise<Resposta> {
  const [banco, loja] = await Promise.all([rodar(dentro(cenario, "banco", "psql", "-XAtc", SQL)), rodar(dentro(cenario, "loja", "bash", "-c", "tail -n 6 /loja/lista; echo =; tail -n 2 /loja/painel; echo =; date +%s"))]);
  if (banco.codigo !== 0) return nao("O banco não respondeu. Veja os logs dele.");
  const [importados, indice, limites] = banco.texto.trim().split("|"), [lista, painel, agora] = loja.texto.split("=\n");
  const pior = (texto = "") => {
    const medidas = texto.trim().split("\n").filter(Boolean).map((l) => l.split(" ").map(Number)).filter(([hora]) => Number(agora) - hora! <= 15);
    return medidas.length ? Math.max(...medidas.map(([, duracao]) => duracao!)) : null;
  };
  return avaliarEtapa(etapa, {
    lista: pior(lista), painel: pior(painel), importados: Number(importados), indiceValido: indice === "t",
    limites: Object.fromEntries(limites!.split(",").map((l) => l.split("=")).map(([t, v]) => [t!, v === "desligado" ? null : Number(v)])),
  });
}
