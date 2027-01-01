import { nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";

export type Fatos = {
  /** Quantos por cento dos pedidos deram certo nos últimos 5 segundos; null se nenhum terminou. */ certos: number | null; /** Chamadas por pedido. */ chamadas: number;
  /** Segundos desde o fim do último engasgo; negativo enquanto ele dura, null se nunca houve. */ desde: number | null;
  /** Algum ajuste ou reinício depois do começo do último engasgo. */ mexeu: boolean; tentativas: number;
};

const ESPERA = 20;
export function avaliarEtapa(etapa: number, { certos, chamadas, desde, mexeu, tentativas }: Fatos): Resposta {
  const taxa = certos === null ? "Nenhum pedido terminou nos últimos segundos" : `${certos}% dos pedidos dão certo`, bem = certos !== null && certos >= 95;
  if (desde !== null && desde < 0) return nao("O engasgo ainda está acontecendo. Espere ele acabar: são 8 segundos.");
  if (desde === null) return nao("O pagamento ainda não engasgou. Use o botão Engasgar.");
  switch (etapa) {
    case 0:
      if (desde < 5) return nao("O engasgo acabou agora. Espere alguns segundos para ver se a loja se recupera.");
      return certos === null || certos < 50 ? sim(`O engasgo acabou há ${desde} segundos, e a loja continua fora: ${taxa.toLowerCase()}, com ${chamadas.toFixed(1).replace(".", ",")} chamadas por pedido.`) : nao(`${taxa}. Se você já ajustou algo, a loja resistiu: siga para a última etapa.`);
    case 1: return bem ? sim(`${taxa}.`) : nao(`${taxa}. O pagamento gasta a capacidade com chamadas de quem já desistiu. Veja a fila nos logs dele.`);
    case 2:
      if (tentativas < 1) return nao("Sem nenhuma nova tentativa, toda falha passageira vira erro para o cliente. Permita ao menos uma.");
      if (mexeu) return nao("Você ajustou ou reiniciou algo depois do último engasgo. Use o botão Engasgar de novo e não mexa em nada.");
      if (desde < ESPERA) return nao(`Faltam ${ESPERA - desde} segundos para avaliar. Por enquanto, ${taxa.toLowerCase()}.`);
      return bem ? sim(`O mesmo engasgo passou, e a loja se recuperou sozinha: ${taxa}.`) : nao(`${taxa}, ${desde} segundos depois do engasgo. A carga de novas tentativas ainda passa da capacidade. Recupere o serviço e tente outro ajuste.`);
    default: return nao("Etapa desconhecida.");
  }
}

const PAGAMENTO = "cat /estado/engasgo 2>/dev/null || echo 0 0; cut -d. -f1 /estado/ligado; echo; stat -c %Y /estado/ajustes.json 2>/dev/null || echo 0; date +%s";
const LOJA = "stat -c %Y /estado/ajustes.json 2>/dev/null || echo 0; cd /cenario && python3 -c 'import ajustes; print(ajustes.ler()[\"tentativas\"])'; tail -n 5 /estado/medidas";

export async function conferir(cenario: string, etapa: number): Promise<Resposta> {
  const [pagamento, loja] = await Promise.all([rodar(dentro(cenario, "pagamento", "bash", "-c", PAGAMENTO)), rodar(dentro(cenario, "loja", "bash", "-c", LOJA))]);
  if (pagamento.codigo !== 0 || loja.codigo !== 0) return nao("Uma das máquinas não respondeu. Espere alguns segundos.");
  const [inicio, fim, ligado, ajustado, agora] = pagamento.texto.trim().split(/\s+/).map(Number) as [number, number, number, number, number];
  const [ajustouLoja, tentativas, ...linhas] = loja.texto.trim().split("\n");
  const somar = (coluna: number) => linhas.reduce((s, l) => s + Number(l.split(" ")[coluna]), 0), pedidos = somar(1);
  return avaliarEtapa(etapa, {
    certos: pedidos ? Math.floor(100 * somar(2) / pedidos) : null, chamadas: pedidos ? somar(3) / pedidos : 0, desde: inicio ? agora - fim : null,
    mexeu: Math.max(ligado, ajustado, Number(ajustouLoja)) > inicio, tentativas: Number(tentativas),
  });
}
