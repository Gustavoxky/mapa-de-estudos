import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Escrito por ferramentas/audio/gerar.py. `versao` muda com o áudio, para o navegador não usar o antigo. */
export type Audio = { versao: string; duracao: number; capitulos: { secao: string; inicio: number }[] };

const arquivo = process.env.AUDIO_INDICE ?? join(process.cwd(), "public", "audio", "indice.json");

/** Os áudios não vão para o Git: sem eles, o app funciona e não mostra o player. */
export function audioDa(aula: string): Audio | undefined {
  if (!existsSync(arquivo)) return undefined;
  return (JSON.parse(readFileSync(arquivo, "utf8")) as Record<string, Audio>)[aula];
}
