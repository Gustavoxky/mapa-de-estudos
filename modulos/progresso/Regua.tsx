import type { CSSProperties } from "react";

/** O progresso em marcas, uma por item: o comprimento mostra o tamanho, e as cheias, o que já foi. O número vai sempre escrito ao lado. */
export const Regua = ({ feitas, total }: { feitas: number; total: number }) =>
  <span className="regua" aria-hidden="true" style={{ "--n": total, "--f": feitas } as CSSProperties} />;
