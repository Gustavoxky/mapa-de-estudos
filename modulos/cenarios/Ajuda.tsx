import type { Etapa } from "@/modulos/cenarios/cenarios";

const Comandos = ({ etapa }: { etapa: Etapa }) =>
  etapa.comandos.map((c) => <div key={c.texto}><small>{`No terminal de ${c.onde}`}</small><pre tabIndex={0}><code>{c.texto}</code></pre></div>);

/** As pistas e os comandos de uma etapa. Com `pedidas`, aparecem só os que a pessoa já pediu. */
export function Ajuda({ etapa, pedidas, pedir }: { etapa: Etapa; pedidas?: { pistas: number; comandos: boolean }; /** Ausente antes de subir. */ pedir?: (qual: "pista" | "comandos") => void }) {
  if (!pedidas) {
    return (
      <>
        <details><summary>Pistas</summary><ul>{etapa.pistas.map((p) => <li key={p}>{p}</li>)}</ul></details>
        <details><summary>Comandos</summary><Comandos etapa={etapa} /></details>
      </>
    );
  }
  const { pistas, comandos } = pedidas, total = etapa.pistas.length;
  return (
    <div className="ajudas">
      <div aria-live="polite">
        {pistas > 0 && <ul>{etapa.pistas.slice(0, pistas).map((p) => <li key={p}>{p}</li>)}</ul>}
        {comandos && <Comandos etapa={etapa} />}
      </div>
      {pedir && pistas < total && <button type="button" onClick={() => pedir("pista")}>{`Pedir uma pista (${pistas + 1} de ${total})`}</button>}
      {pedir && !comandos && <button type="button" onClick={() => pedir("comandos")}>Ver os comandos</button>}
    </div>
  );
}
