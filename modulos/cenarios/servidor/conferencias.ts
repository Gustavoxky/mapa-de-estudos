import { conferir as discoCheio } from "@/modulos/cenarios/servidor/conferencias/disco-cheio";
import { conferir as migracaoTravada } from "@/modulos/cenarios/servidor/conferencias/migracao-travada";
import { conferir as primarioCaiu } from "@/modulos/cenarios/servidor/conferencias/primario-caiu";
import { conferir as tempestade } from "@/modulos/cenarios/servidor/conferencias/tempestade";
import type { Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import type { Estado } from "@/modulos/cenarios/servidor/estado";

/** As regras de cada cenário. Olham o estado real das máquinas, nunca o que a pessoa digitou. */
export const conferencias: Record<string, (cenario: string, etapa: number, estado: Estado) => Promise<Resposta>> = {
  "primario-caiu": primarioCaiu,
  "migracao-travada": migracaoTravada,
  "disco-cheio": discoCheio,
  tempestade: tempestade,
};
