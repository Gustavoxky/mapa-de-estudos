import { nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";

export type Promocao = { id: number; tipo: "unidade" | "kit"; oferta: number; fim: boolean; deadlocks: number; erros: number; teclados: number; mouses: number };

/** As promoções vêm da mais antiga para a mais nova. */
export function avaliarEtapa(etapa: number, promocoes: Promocao[]): Resposta {
  const tipo = etapa === 2 ? "kit" : "unidade", botao = etapa === 2 ? "Abrir a promoção de kits" : "Abrir a promoção";
  const p = promocoes.findLast((x) => x.tipo === tipo);
  if (!p) return nao(`Ainda não houve essa promoção. Use o botão ${botao}.`);
  if (!p.fim) return nao("A promoção ainda está aberta. Espere alguns segundos.");
  const erros = p.erros ? ` Além disso, ${p.erros} compras deram erro: veja os logs da loja.` : "";
  switch (etapa) {
    case 0: {
      const pior = promocoes.find((x) => x.tipo === "unidade" && x.fim && x.teclados > x.oferta);
      return pior ? sim(`Na promoção ${pior.id}, a loja vendeu ${pior.teclados} teclados e tinha ${pior.oferta}.`) : nao("Nenhuma promoção vendeu mais do que tinha.");
    }
    case 1:
      if (p.teclados > p.oferta) return nao(`A última promoção vendeu ${p.teclados} teclados, e só havia ${p.oferta}. Se já mudou a função, abra outra promoção.`);
      if (p.teclados < p.oferta) return nao(`A última promoção vendeu só ${p.teclados} dos ${p.oferta} teclados, com gente querendo comprar.${erros}`);
      return sim(`Na promoção ${p.id}, 320 tentativas disputaram ${p.oferta} teclados, e exatamente ${p.teclados} foram vendidos.`);
    case 2:
      if (p.deadlocks) return nao(`A última promoção de kits teve ${p.deadlocks} deadlocks e vendeu ${p.teclados} de ${p.oferta}. Se já mudou a função, abra outra.`);
      if (p.teclados !== p.mouses) return nao(`Saíram ${p.teclados} teclados e ${p.mouses} mouses: algum kit foi vendido pela metade.`);
      if (p.teclados !== p.oferta) return nao(`A última promoção vendeu ${p.teclados} kits, e deveria vender ${p.oferta}.${erros}`);
      return sim(`Os ${p.oferta} kits foram vendidos inteiros, sem nenhum deadlock.`);
    default: return nao("Etapa desconhecida.");
  }
}

const SQL = `SELECT coalesce(json_agg(t ORDER BY id), '[]') FROM (SELECT p.id, tipo, oferta, fim IS NOT NULL AS fim, coalesce(deadlocks, 0) AS deadlocks, coalesce(erros, 0) AS erros,
  count(v.id) FILTER (WHERE produto = 1)::int AS teclados, count(v.id) FILTER (WHERE produto = 2)::int AS mouses FROM promocoes p LEFT JOIN vendas v ON v.promocao = p.id GROUP BY p.id) t`;

export async function conferir(cenario: string, etapa: number): Promise<Resposta> {
  const banco = await rodar(dentro(cenario, "banco", "psql", "-XAtc", SQL));
  return banco.codigo === 0 ? avaliarEtapa(etapa, JSON.parse(banco.texto)) : nao("O banco não respondeu. Veja os logs dele.");
}
