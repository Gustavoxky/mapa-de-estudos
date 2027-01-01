import { responder } from "@/lib/local/api";

export const dynamic = "force-dynamic";

type Contexto = { params: Promise<{ caminho: string[] }> };
const atender = async (pedido: Request, { params }: Contexto) => responder(pedido, (await params).caminho);
export { atender as GET, atender as POST };
