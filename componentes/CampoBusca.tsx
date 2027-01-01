"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const consultaDe = (texto: string) => `q=${encodeURIComponent(texto.trim())}`;
/** Troca só o endereço, sem pedir a página de novo a cada letra. O Next.js atualiza useSearchParams. */
const trocarConsulta = (texto: string) => history.replaceState(null, "", `${location.pathname}?${consultaDe(texto)}`);

export function CampoBusca() {
  const caminho = usePathname(), rota = useRouter(), consulta = useSearchParams().get("q") ?? "";
  const naBusca = /^\/busca\/?$/.test(caminho);
  const [valor, setValor] = useState(naBusca ? consulta : "");
  const campo = useRef<HTMLInputElement>(null);
  const indoParaBusca = useRef(false);

  // Ao trocar de página, o campo segue o endereço, a não ser que a pessoa ainda esteja digitando a busca.
  useEffect(() => {
    const chegando = indoParaBusca.current;
    indoParaBusca.current = false;
    if (!naBusca) setValor("");
    else if (chegando) trocarConsulta(campo.current!.value); // o que foi digitado enquanto a página abria
    else if (document.activeElement !== campo.current) setValor(consulta);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caminho]);

  // "/" leva à busca de qualquer página, menos quando a pessoa está escrevendo
  useEffect(() => {
    const atalho = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      campo.current?.focus();
      campo.current?.select();
    };
    addEventListener("keydown", atalho);
    return () => removeEventListener("keydown", atalho);
  }, []);

  const digitar = (novo: string) => {
    setValor(novo);
    if (naBusca) trocarConsulta(novo);
    else if (!indoParaBusca.current && novo.trim().length > 1) {
      indoParaBusca.current = true;
      rota.push(`/busca?${consultaDe(novo)}`);
    }
  };
  return (
    <input ref={campo} type="search" placeholder="Buscar nas aulas" aria-label="Buscar nas aulas" aria-keyshortcuts="/"
      value={valor} onChange={(e) => digitar(e.target.value)} />
  );
}
