import { LER_LOJA, lerLoja, nao, sim, type Loja, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";

export type Fatos = {
  loja: Loja; /** O papel com que cada endereço do invasor leu os clientes nos últimos 5 segundos; null se está do lado de fora. */ invasor: [string | null, string | null];
  /** A senha que vazou ainda abre uma conexão. */ vazada: boolean; /** Superusuários além de postgres e do papel da loja. */ intrusos: string[]; /** Uma função ainda recria papéis. */ recria: boolean;
  /** O que o papel da loja pode e não precisa. */ excesso: string[]; leituras: number;
};

export function avaliarEtapa(etapa: number, f: Fatos): Resposta {
  const parada = "A loja não está gravando pedidos. Veja o erro nos logs dela.";
  const [primeiro] = f.invasor, dentroComo = f.invasor.find(Boolean);
  switch (etapa) {
    case 0:
      if (primeiro) return nao("O primeiro endereço ainda lê a tabela de clientes. Se você já criou a regra, falta recarregá-la ou encerrar a sessão aberta.");
      return f.loja === "atende" ? sim("O endereço está bloqueado, e a loja continua gravando. Não comemore ainda: ele tem a senha.") : nao(parada);
    case 1:
      if (f.vazada) return nao("A senha que vazou ainda funciona.");
      if (f.invasor.includes("loja")) return nao("A senha mudou, mas ele continua lendo em uma sessão que já estava aberta.");
      return f.loja === "atende" ? sim(`A senha vazada não vale mais, e a loja usa a nova.${dentroComo ? ` Mas alguém acaba de ler os clientes com o papel ${dentroComo}.` : ""}`) : nao(parada);
    case 2:
      if (f.intrusos.length) return nao(`Ainda há superusuário que não é seu: ${f.intrusos.join(", ")}. Se você já o removeu, ele voltou.`);
      if (f.recria) return nao("O papel sumiu, mas uma função que cria papéis continua no banco, à espera do próximo pedido.");
      if (f.vazada) return nao("A senha que vazou ainda funciona. Volte à etapa anterior.");
      if (dentroComo) return nao("Ele ainda lê os clientes em uma sessão aberta.");
      return f.loja === "atende" ? sim("O invasor tenta entrar e não consegue mais, e nada o traz de volta.") : nao(parada);
    case 3:
      if (f.excesso.length) return nao(`O papel da loja ainda pode mais do que precisa: ${f.excesso.join("; ")}.`);
      if (f.loja !== "atende") return nao(`${parada} Talvez falte uma permissão que ela usa.`);
      if (f.intrusos.length || f.vazada || dentroComo) return nao("O papel da loja está certo, mas o invasor ainda tem como entrar. Volte às etapas anteriores.");
      return sim(`O papel da loja só faz o que a loja precisa. Até aqui, o invasor leu a tabela de clientes inteira ${f.leituras.toLocaleString("pt-BR")} ${f.leituras === 1 ? "vez" : "vezes"}.`);
    default: return nao("Etapa desconhecida.");
  }
}

const SQL = `SELECT coalesce((SELECT string_agg(rolname, ',') FROM pg_roles WHERE rolsuper AND rolname NOT IN ('postgres', 'loja')), ''),
  EXISTS (SELECT FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND prosrc ~* 'create +(role|user)'),
  coalesce((SELECT concat_ws(',', CASE WHEN rolsuper THEN 'é superusuário' END, CASE WHEN rolcreaterole THEN 'cria papéis' END,
    CASE WHEN has_column_privilege(oid, 'clientes', 'email', 'SELECT') OR has_column_privilege(oid, 'clientes', 'nome', 'SELECT') THEN 'lê nome ou e-mail dos clientes' END,
    CASE WHEN has_table_privilege(oid, 'clientes', 'INSERT, UPDATE, DELETE, TRUNCATE') THEN 'altera clientes' END,
    CASE WHEN has_table_privilege(oid, 'pedidos', 'UPDATE, DELETE, TRUNCATE') THEN 'altera ou apaga pedidos' END) FROM pg_roles WHERE rolname = 'loja'), 'o papel loja não existe mais')`;
const INVASOR = "for n in 1 2; do cat /rota/$n 2>/dev/null || echo 0 -; done; wc -l < /rota/leituras; date +%s";

export async function conferir(cenario: string, etapa: number): Promise<Resposta> {
  const [banco, senha, loja, rota] = await Promise.all([
    rodar(dentro(cenario, "banco", "psql", "-XAtc", SQL)),
    rodar(dentro(cenario, "banco", "env", "PGPASSWORD=loja-2024", "psql", "-h", "127.0.0.1", "-U", "loja", "-XAtc", "SELECT 1")),
    rodar(dentro(cenario, "loja", ...LER_LOJA)), rodar(dentro(cenario, "externo1", "bash", "-c", INVASOR)),
  ]);
  if (banco.codigo !== 0 || rota.codigo !== 0) return nao("O banco não respondeu. Veja os logs dele.");
  const [intrusos, recria, excesso] = banco.texto.trim().split("|"), linhas = rota.texto.trim().split("\n"), agora = Number(linhas[3]);
  const quem = (linha: string) => { const [hora, papel] = linha.split(" "); return agora - Number(hora) <= 5 ? papel! : null; };
  const lista = (t?: string) => (t ? t.split(",") : []);
  return avaliarEtapa(etapa, {
    loja: lerLoja(loja.texto), invasor: [quem(linhas[0]!), quem(linhas[1]!)], vazada: senha.codigo === 0,
    intrusos: lista(intrusos), recria: recria === "t", excesso: lista(excesso), leituras: Number(linhas[2]),
  });
}
