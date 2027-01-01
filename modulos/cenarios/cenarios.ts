import { cenario as discoCheio } from "@/modulos/cenarios/ambientes/disco-cheio/roteiro";
import { cenario as migracaoTravada } from "@/modulos/cenarios/ambientes/migracao-travada/roteiro";
import { cenario as primarioCaiu } from "@/modulos/cenarios/ambientes/primario-caiu/roteiro";
import { cenario as tempestade } from "@/modulos/cenarios/ambientes/tempestade/roteiro";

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

export const cenarios: Cenario[] = [primarioCaiu, migracaoTravada, discoCheio, tempestade];
