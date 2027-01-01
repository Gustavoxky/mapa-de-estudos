"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { buscar, indexar, trecho, type Documento, type Indice } from "@/modulos/navegacao/busca";
import { RAIZ } from "@/modulos/comum/raiz";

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
  if (consulta.trim().length < 2) return <div className="coluna"><h1>Busca</h1><p className="sub">Digite ao menos duas letras.</p></div>;
  if (!indice) return <div className="coluna"><h1>Busca</h1><p className="sub">Buscando…</p></div>;
  const achados = buscar(indice, consulta);
  return (
    <div className="coluna">
      <h1 aria-live="polite">{`${achados.length} ${achados.length === 1 ? "resultado" : "resultados"}`}</h1>
      <p className="sub">{achados.length ? <>Para “{consulta}”</> : <>Nenhuma aula tem “{consulta}”. Tente menos palavras ou um termo mais geral.</>}</p>
      <div className="lista">
        {achados.map((a) => {
          const t = trecho(a, consulta);
          return (
            <Link key={a.id} className="item" data-cor={a.cor} href={`/aulas/${a.id}`} prefetch={false}>
              <b>{a.nome}</b> <small>{a.trilha}</small>
              {t && <p>{t.antes}<mark>{t.achado}</mark>{t.depois}</p>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
