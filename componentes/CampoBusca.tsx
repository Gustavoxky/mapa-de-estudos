"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function CampoBusca() {
  const caminho = usePathname(), rota = useRouter(), consulta = useSearchParams().get("q") ?? "";
  const naBusca = /^\/busca\/?$/.test(caminho);
  const [valor, setValor] = useState(naBusca ? consulta : "");
  const campo = useRef<HTMLInputElement>(null);
  const indoParaBusca = useRef(false);

  // Ao trocar de página, o campo segue o endereço, a não ser que a pessoa ainda esteja digitando a busca.
  useEffect(() => {
    indoParaBusca.current = false;
    if (!naBusca) setValor("");
    else if (document.activeElement !== campo.current) setValor(consulta);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caminho]);

  const digitar = (novo: string) => {
    setValor(novo);
    const q = novo.trim();
    const endereco = `/busca?q=${encodeURIComponent(q)}`;
    if (naBusca || indoParaBusca.current) rota.replace(endereco);
    else if (q.length > 1) {
      indoParaBusca.current = true;
      rota.push(endereco);
    }
  };
  return (
    <input ref={campo} type="search" placeholder="Buscar nas aulas" aria-label="Buscar nas aulas"
      value={valor} onChange={(e) => digitar(e.target.value)} />
  );
}
