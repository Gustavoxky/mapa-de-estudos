import { conferir as agenteObediente } from "@/modulos/cenarios/servidor/conferencias/agente-obediente";
import { conferir as apagaramOsPedidos } from "@/modulos/cenarios/servidor/conferencias/apagaram-os-pedidos";
import { conferir as assistentePiorou } from "@/modulos/cenarios/servidor/conferencias/assistente-piorou";
import { conferir as buscaInjetada } from "@/modulos/cenarios/servidor/conferencias/busca-injetada";
import { conferir as buscaSilenciosa } from "@/modulos/cenarios/servidor/conferencias/busca-silenciosa";
import { conferir as cacheVencido } from "@/modulos/cenarios/servidor/conferencias/cache-vencido";
import { conferir as certificadoVencido } from "@/modulos/cenarios/servidor/conferencias/certificado-vencido";
import { conferir as clienteBarulhento } from "@/modulos/cenarios/servidor/conferencias/cliente-barulhento";
import { conferir as cobrancaDupla } from "@/modulos/cenarios/servidor/conferencias/cobranca-dupla";
import { conferir as consultaLenta } from "@/modulos/cenarios/servidor/conferencias/consulta-lenta";
import { conferir as copiaVazia } from "@/modulos/cenarios/servidor/conferencias/copia-vazia";
import { conferir as credencialVazada } from "@/modulos/cenarios/servidor/conferencias/credencial-vazada";
import { conferir as custoDisparou } from "@/modulos/cenarios/servidor/conferencias/custo-disparou";
import { conferir as discoCheio } from "@/modulos/cenarios/servidor/conferencias/disco-cheio";
import { conferir as doisLideres } from "@/modulos/cenarios/servidor/conferencias/dois-lideres";
import { conferir as duasVersoes } from "@/modulos/cenarios/servidor/conferencias/duas-versoes";
import { conferir as enderecoAntigo } from "@/modulos/cenarios/servidor/conferencias/endereco-antigo";
import { conferir as enderecoInterno } from "@/modulos/cenarios/servidor/conferencias/endereco-interno";
import { conferir as falhasPequenas } from "@/modulos/cenarios/servidor/conferencias/falhas-pequenas";
import { conferir as filaTravada } from "@/modulos/cenarios/servidor/conferencias/fila-travada";
import { conferir as lentidaoSemDono } from "@/modulos/cenarios/servidor/conferencias/lentidao-sem-dono";
import { conferir as migracaoTravada } from "@/modulos/cenarios/servidor/conferencias/migracao-travada";
import { conferir as pacoteTrocado } from "@/modulos/cenarios/servidor/conferencias/pacote-trocado";
import { conferir as pedidoAlheio } from "@/modulos/cenarios/servidor/conferencias/pedido-alheio";
import { conferir as primarioCaiu } from "@/modulos/cenarios/servidor/conferencias/primario-caiu";
import { conferir as processoSome } from "@/modulos/cenarios/servidor/conferencias/processo-some";
import { conferir as semConexoes } from "@/modulos/cenarios/servidor/conferencias/sem-conexoes";
import { conferir as tempestade } from "@/modulos/cenarios/servidor/conferencias/tempestade";
import { conferir as tokenAceito } from "@/modulos/cenarios/servidor/conferencias/token-aceito";
import { conferir as vendeuDemais } from "@/modulos/cenarios/servidor/conferencias/vendeu-demais";
import type { Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import type { Estado } from "@/modulos/cenarios/servidor/estado";

/** As regras de cada cenário. Olham o estado real das máquinas, nunca o que a pessoa digitou. */
export const conferencias: Record<string, (cenario: string, etapa: number, estado: Estado) => Promise<Resposta>> = {
  "primario-caiu": primarioCaiu,
  "migracao-travada": migracaoTravada,
  "disco-cheio": discoCheio,
  tempestade,
  "apagaram-os-pedidos": apagaramOsPedidos,
  "cobranca-dupla": cobrancaDupla,
  "consulta-lenta": consultaLenta,
  "credencial-vazada": credencialVazada,
  "certificado-vencido": certificadoVencido,
  "sem-conexoes": semConexoes,
  "vendeu-demais": vendeuDemais,
  "cache-vencido": cacheVencido,
  "dois-lideres": doisLideres,
  "fila-travada": filaTravada,
  "processo-some": processoSome,
  "duas-versoes": duasVersoes,
  "endereco-antigo": enderecoAntigo,
  "pedido-alheio": pedidoAlheio,
  "busca-silenciosa": buscaSilenciosa,
  "agente-obediente": agenteObediente,
  "assistente-piorou": assistentePiorou,
  "custo-disparou": custoDisparou,
  "busca-injetada": buscaInjetada,
  "endereco-interno": enderecoInterno,
  "token-aceito": tokenAceito,
  "falhas-pequenas": falhasPequenas,
  "copia-vazia": copiaVazia,
  "cliente-barulhento": clienteBarulhento,
  "pacote-trocado": pacoteTrocado,
  "lentidao-sem-dono": lentidaoSemDono,
};
