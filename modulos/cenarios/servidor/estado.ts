import { projeto, rodar } from "@/modulos/cenarios/servidor/docker";

export type Estado = { existe: boolean; /** Muda quando o cenário é recriado. */ vez: string; servicos: Record<string, "ligada" | "desligada">; ocupado: boolean; /** A causa do plantão com que as máquinas subiram; ausente na do roteiro. */ variante?: string };

const global_ = globalThis as unknown as { mapaOcupados?: Set<string> };
/** Cenários sendo criados ou apagados agora. Fica no processo, e não no módulo, que o Next.js pode carregar mais de uma vez. */
export const ocupados = (global_.mapaOcupados ??= new Set<string>());

export function lerEstado(texto: string, ocupado = false): Estado {
  const linhas = texto.split("\n").filter(Boolean).map((l) => l.split("\t"));
  const variante = linhas.find((l) => l[3])?.[3];
  return {
    existe: linhas.length > 0, vez: linhas.map((l) => l[2]).sort().join(" "), ocupado,
    servicos: Object.fromEntries(linhas.map(([servico, estado]) => [servico!, estado === "running" ? "ligada" : "desligada"])),
    ...(variante && { variante }),
  };
}

export async function estadoDe(cenario: string): Promise<Estado> {
  const { texto } = await rodar(["ps", "-a", "--filter", `label=com.docker.compose.project=${projeto(cenario)}`, "--format", '{{.Label "com.docker.compose.service"}}\t{{.State}}\t{{.ID}}\t{{.Label "mapa.variante"}}']);
  return lerEstado(texto, ocupados.has(cenario));
}
