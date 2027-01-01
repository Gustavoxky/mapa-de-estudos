import type { Documento } from "@/lib/busca";
import { trilhas } from "@/lib/conteudo";

export const dynamic = "force-static";

export function GET() {
  const documentos: Documento[] = trilhas.flatMap((t) =>
    t.aulas.map(({ id, nome, texto }) => ({ id, nome, trilha: t.nome, cor: t.cor, texto })));
  return Response.json(documentos);
}
