import type { Secao } from "@/lib/markdown";

function Lista({ secoes }: { secoes: Secao[] }) {
  return (
    <nav aria-label="Nesta aula">
      <ol>{secoes.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.nome}</a></li>)}</ol>
    </nav>
  );
}

/** Ao lado do texto em telas largas; recolhido no início da aula nas estreitas. O CSS mostra um dos dois. */
export function Indice({ secoes }: { secoes: Secao[] }) {
  if (secoes.length < 2) return null;
  return (
    <>
      <details className="indice estreito"><summary>Nesta aula</summary><Lista secoes={secoes} /></details>
      <aside className="indice largo"><p>Nesta aula</p><Lista secoes={secoes} /></aside>
    </>
  );
}
