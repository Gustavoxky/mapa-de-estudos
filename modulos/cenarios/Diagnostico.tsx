"use client";
import type { Diagnostico as Dados } from "@/modulos/cenarios/servidor/diagnostico";

const NOMES = { pronto: "pronto", ausente: "não encontrado", parado: "parado", antigo: "versão antiga", "sem-permissao": "sem permissão" };
const gb = (bytes: number) => `${Math.round(bytes / 1e9)} GB`;

export function Diagnostico({ dados, conferir }: { dados: Dados | null; conferir: () => void }) {
  if (!dados) return <p className="sub" role="status">Conferindo a sua máquina…</p>;
  const detalhes = (
    <>
      <p className="sub">{`${dados.nomeSistema} (${dados.arquitetura}), ${dados.processadores} processadores, ${gb(dados.memoria)} de memória${dados.disco === null ? "" : ` e ${gb(dados.disco)} livres no disco`}.`}</p>
      <ul>
        {dados.ferramentas.map((f) => (
          <li key={f.nome} data-estado={f.estado === "pronto" ? "pronto" : "falta"}>
            <b>{f.nome}</b> <span>{NOMES[f.estado]}{f.versao && ` (${f.versao})`}</span>
            {f.ajuda && <p>{f.ajuda} {f.endereco && <a href={f.endereco} target="_blank" rel="noreferrer">Ver como instalar</a>}</p>}
            {f.comando && <pre tabIndex={0}><code>{f.comando}</code></pre>}
          </li>
        ))}
      </ul>
      {dados.avisos.map((a) => <p key={a} className="feito">{a}</p>)}
      <button type="button" className="botao leve" onClick={conferir}>Conferir de novo</button>
    </>
  );
  // pronta, basta uma linha; os avisos continuam à vista
  if (dados.pronto && !dados.avisos.length) return <details className="diagnostico pronta"><summary>Sua máquina está pronta</summary>{detalhes}</details>;
  return (
    <section className="diagnostico" aria-labelledby="diagnostico">
      <h2 id="diagnostico">{dados.pronto ? "Sua máquina está pronta" : "Falta preparar a sua máquina"}</h2>
      {detalhes}
    </section>
  );
}
