import type { Cor } from "@/modulos/aulas/conteudo";
import { cenario as agenteObediente } from "@/modulos/cenarios/ambientes/agente-obediente/roteiro";
import { cenario as apagaramOsPedidos } from "@/modulos/cenarios/ambientes/apagaram-os-pedidos/roteiro";
import { cenario as assistentePiorou } from "@/modulos/cenarios/ambientes/assistente-piorou/roteiro";
import { cenario as buscaInjetada } from "@/modulos/cenarios/ambientes/busca-injetada/roteiro";
import { cenario as buscaSilenciosa } from "@/modulos/cenarios/ambientes/busca-silenciosa/roteiro";
import { cenario as cacheVencido } from "@/modulos/cenarios/ambientes/cache-vencido/roteiro";
import { cenario as certificadoVencido } from "@/modulos/cenarios/ambientes/certificado-vencido/roteiro";
import { cenario as clienteBarulhento } from "@/modulos/cenarios/ambientes/cliente-barulhento/roteiro";
import { cenario as cobrancaDupla } from "@/modulos/cenarios/ambientes/cobranca-dupla/roteiro";
import { cenario as consultaLenta } from "@/modulos/cenarios/ambientes/consulta-lenta/roteiro";
import { cenario as copiaVazia } from "@/modulos/cenarios/ambientes/copia-vazia/roteiro";
import { cenario as credencialVazada } from "@/modulos/cenarios/ambientes/credencial-vazada/roteiro";
import { cenario as custoDisparou } from "@/modulos/cenarios/ambientes/custo-disparou/roteiro";
import { cenario as discoCheio } from "@/modulos/cenarios/ambientes/disco-cheio/roteiro";
import { cenario as doisLideres } from "@/modulos/cenarios/ambientes/dois-lideres/roteiro";
import { cenario as duasVersoes } from "@/modulos/cenarios/ambientes/duas-versoes/roteiro";
import { cenario as enderecoAntigo } from "@/modulos/cenarios/ambientes/endereco-antigo/roteiro";
import { cenario as enderecoInterno } from "@/modulos/cenarios/ambientes/endereco-interno/roteiro";
import { cenario as falhasPequenas } from "@/modulos/cenarios/ambientes/falhas-pequenas/roteiro";
import { cenario as filaTravada } from "@/modulos/cenarios/ambientes/fila-travada/roteiro";
import { cenario as lentidaoSemDono } from "@/modulos/cenarios/ambientes/lentidao-sem-dono/roteiro";
import { cenario as migracaoTravada } from "@/modulos/cenarios/ambientes/migracao-travada/roteiro";
import { cenario as pacoteTrocado } from "@/modulos/cenarios/ambientes/pacote-trocado/roteiro";
import { cenario as pedidoAlheio } from "@/modulos/cenarios/ambientes/pedido-alheio/roteiro";
import { cenario as primarioCaiu } from "@/modulos/cenarios/ambientes/primario-caiu/roteiro";
import { cenario as processoSome } from "@/modulos/cenarios/ambientes/processo-some/roteiro";
import { cenario as semConexoes } from "@/modulos/cenarios/ambientes/sem-conexoes/roteiro";
import { cenario as tempestade } from "@/modulos/cenarios/ambientes/tempestade/roteiro";
import { cenario as tokenAceito } from "@/modulos/cenarios/ambientes/token-aceito/roteiro";
import { cenario as vendeuDemais } from "@/modulos/cenarios/ambientes/vendeu-demais/roteiro";

/** O que a tela mostra de cada cenário e tudo o que o servidor local aceita executar nele. */
export type Etapa = { titulo: string; objetivo: string; pistas: string[]; comandos: { onde: string; texto: string }[]; pensar: string };
export type Cenario = {
  id: string; nome: string; resumo: string; /** Id da aula com a teoria. */ aula: string; minutos: number; download: string;
  /** Com quem o terminal entra nas máquinas. */
  usuario: "postgres" | "root";
  servicos: { id: string; nome: string; papel: string }[];
  /** `comando` são argumentos do docker compose, fixos aqui: nada do pedido entra neles. */
  acoes: { id: string; nome: string; servico: string; quando: "ligada" | "desligada"; comando: string[] }[];
  etapas: Etapa[];
};

export const grupos: { nome: string; cor: Cor; cenarios: Cenario[] }[] = [
  { nome: "Banco de dados", cor: "verde", cenarios: [primarioCaiu, migracaoTravada, duasVersoes, discoCheio, apagaramOsPedidos, copiaVazia, consultaLenta, semConexoes] },
  { nome: "Concorrência e filas", cor: "ciano", cenarios: [vendeuDemais, cobrancaDupla, filaTravada, doisLideres] },
  { nome: "Carga e operação", cor: "ambar", cenarios: [tempestade, cacheVencido, clienteBarulhento, lentidaoSemDono, processoSome, certificadoVencido, enderecoAntigo] },
  { nome: "Sistemas com IA", cor: "lilas", cenarios: [buscaSilenciosa, agenteObediente, assistentePiorou, custoDisparou] },
  { nome: "Segurança", cor: "rosa", cenarios: [pedidoAlheio, credencialVazada, buscaInjetada, enderecoInterno, tokenAceito, falhasPequenas, pacoteTrocado] },
];

export const cenarios = grupos.flatMap((g) => g.cenarios);

/** O que as listas mostram, sem levar os roteiros inteiros para o navegador. */
export const resumir = ({ id, nome, resumo, minutos, etapas }: Cenario) => ({ id, nome, resumo, minutos, etapas: etapas.length });

/** O que o histórico e a sugestão precisam saber de cada grupo. */
export const assuntos = grupos.map(({ nome, cor, cenarios }) => ({ nome, cor, cenarios: cenarios.map((c) => ({ id: c.id, nome: c.nome, minutos: c.minutos, etapas: c.etapas.length })) }));
