/** Começo de todo endereço do site. <Link> e o roteador já o acrescentam; arquivos de public/ e fetch, não. */
export const RAIZ = process.env.RAIZ ?? "";
/** De onde vêm os áudios: deste app ou, no pacote baixado, do site. */
export const AUDIO = process.env.AUDIO ?? `${RAIZ}/audio`;
