import type { Documento } from "@/modulos/navegacao/busca";
import { trilhas } from "@/modulos/aulas/conteudo";

export const dynamic = "force-static";

export function GET() {
  const documentos: Documento[] = trilhas.flatMap((t) =>
    t.aulas.map(({ id, nome, texto }) => ({ id, nome, trilha: t.nome, cor: t.cor, texto })));
  return Response.json(documentos);
}
