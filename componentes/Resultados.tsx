"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { buscar, indexar, type Documento, type Indice } from "@/lib/busca";
import { RAIZ } from "@/lib/raiz";

async function baixar(): Promise<Documento[]> {
  const r = await fetch(`${RAIZ}/busca.json`);
  if (!r.ok) throw new Error(`busca.json: ${r.status}`);
  return r.json();
}

export function Resultados({ carregar = baixar }: { carregar?: () => Promise<Documento[]> }) {
  const consulta = useSearchParams().get("q") ?? "";
  const [indice, setIndice] = useState<Indice | "falhou" | null>(null);

  useEffect(() => {
    let vivo = true;
    carregar().then((d) => vivo && setIndice(indexar(d)), () => vivo && setIndice("falhou"));
    return () => { vivo = false; };
    // o índice é baixado uma vez por visita à página
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (indice === "falhou") return <p role="alert">Não foi possível carregar a busca. Recarregue a página para tentar de novo.</p>;
  if (consulta.trim().length < 2) return <><h1>Busca</h1><p className="sub">Digite ao menos duas letras.</p></>;
  if (!indice) return <><h1>Busca</h1><p className="sub">Buscando…</p></>;
  const achados = buscar(indice, consulta);
  return (
    <>
      <h1 aria-live="polite">{`${achados.length} ${achados.length === 1 ? "resultado" : "resultados"}`}</h1>
      <p className="sub">Para “{consulta}”</p>
      <div className="lista">
        {achados.map((a) => (
          <Link key={a.id} className="item" href={`/aulas/${a.id}`} prefetch={false}><b>{a.nome}</b> (aula de {a.trilha})</Link>
        ))}
      </div>
    </>
  );
}
