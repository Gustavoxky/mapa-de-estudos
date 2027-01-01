import { nao, sim, type Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { dentro, rodar } from "@/modulos/cenarios/servidor/docker";

export type Exame = {
  /** O erro de quem confia só nessa raiz; vazio se a conexão é aceita. */ antiga: string; nova: string; /** O servidor apresenta o mesmo certificado que está no disco. */ emDia: boolean;
  /** Quando /certs/depois.sh foi gravado. */ gancho: number | null; renovacao: number; /** Cada leitura do certificado: hora e autoridade. */ trocas: [number, string][];
};
export type Confianca = { confia: string[]; /** Certificados de confiança que não são raízes. */ outros: number; ultimo: [number, string]; erros: number[]; agora: number };

export function avaliarEtapa(etapa: number, e: Exame, c: Confianca): Resposta {
  const paga = c.ultimo[1] === "ok" && c.agora - c.ultimo[0] <= 4, aceito = !e.antiga || !e.nova;
  const motivo = e.antiga.includes("expired") ? "O servidor ainda apresenta o certificado vencido, embora o do disco seja outro."
    : e.antiga.includes("issuer") && e.nova.includes("issuer") ? "O certificado está no prazo, mas o servidor não envia o intermediário que o liga à raiz." : `O servidor não passa na verificação: ${e.antiga}.`;
  switch (etapa) {
    case 0:
      if (!aceito) return nao(paga ? `${motivo} A loja só paga porque você mudou o que ela aceita.` : motivo);
      return paga ? sim("O servidor apresenta a cadeia completa, e a loja voltou a pagar.") : nao("O servidor está certo, mas a loja não consegue pagar. Veja o erro nos logs dela e no que ela confia.");
    case 1:
      if (e.gancho === null) return nao("Ainda não existe /certs/depois.sh.");
      if (e.renovacao <= e.gancho) return nao("O script existe, mas a renovação não rodou depois dele. Use o botão Rodar a renovação.");
      if (!e.emDia) return nao("A renovação gravou um certificado novo, e o servidor continua com o anterior.");
      if (!aceito) return nao(motivo);
      return paga ? sim("A renovação rodou sozinha do começo ao fim, e a loja continuou pagando.") : nao("A loja não consegue pagar. Veja o erro nos logs dela.");
    case 2: {
      if (e.nova) return nao(aceito ? "O servidor ainda usa a autoridade antiga." : motivo);
      if (!paga) return nao("O servidor já usa a autoridade nova, mas a loja não consegue pagar. Ela confia na raiz nova?");
      if (c.confia.includes("antiga")) return nao("A troca funcionou, mas a loja ainda confia na raiz antiga.");
      if (!c.confia.includes("nova") || c.outros) return nao("A loja deve confiar na raiz nova e em nada mais.");
      const troca = e.trocas.findLast(([, a], i) => a === "nova" && e.trocas[i - 1]?.[1] === "antiga")?.[0] ?? 0;
      const falhas = c.erros.filter((h) => h >= troca - 15).length;
      if (falhas) return nao(`A troca está feita, mas ${falhas} ${falhas === 1 ? "pagamento falhou" : "pagamentos falharam"} perto dela. Volte com renovar antiga, confie nas duas raízes e repita.`);
      return sim("A raiz mudou, e nenhum pagamento falhou no caminho.");
    }
    default: return nao("Etapa desconhecida.");
  }
}

export async function conferir(cenario: string, etapa: number): Promise<Resposta> {
  const [exame, confianca] = await Promise.all([rodar(dentro(cenario, "pagamento", "python3", "/cenario/exame.py")), rodar(dentro(cenario, "loja", "python3", "/cenario/confianca.py"))]);
  if (exame.codigo !== 0 || confianca.codigo !== 0) return nao("Uma das máquinas não respondeu. Veja se /certs/servidor.pem ainda existe e confira de novo.");
  return avaliarEtapa(etapa, JSON.parse(exame.texto), JSON.parse(confianca.texto));
}
