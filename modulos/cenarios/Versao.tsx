"use client";
import { useEffect, useState, type ReactNode } from "react";
import { REPOSITORIO, enderecoDo, comandoPara, usePacote } from "@/modulos/cenarios/Baixar";
import { pedir } from "@/modulos/cenarios/usar-local";
import { RAIZ } from "@/modulos/comum/raiz";

const PREFERENCIA = "mapa-estudos-avisar-versao";
const avisar = () => { try { return localStorage.getItem(PREFERENCIA) !== "nao"; } catch { return true; } };
const ler = async <T,>(caminho: string) => (await pedir(caminho)).json() as Promise<T>;

/** No app local, avisa antes do conteúdo que saiu outra versão e, depois dele, deixa desligar a consulta. No site, só o conteúdo. */
export function Versao({ children }: { children: ReactNode }) {
  const [atual, setAtual] = useState<string | null>(null), [nova, setNova] = useState<string | null>(null), [ligado, setLigado] = useState(false);
  const pacote = usePacote();
  useEffect(() => {
    if (RAIZ) return;
    ler<{ atual: string }>("versao").then((v) => { setAtual(v.atual); setLigado(avisar()); }, () => {});
  }, []);
  useEffect(() => {
    if (!ligado) return setNova(null);
    let valendo = true;
    ler<{ nova: string | null }>("versao/nova").then((v) => { if (valendo) setNova(v.nova); }, () => {});
    return () => { valendo = false; };
  }, [ligado]);
  const mudar = (sim: boolean) => { setLigado(sim); try { localStorage.setItem(PREFERENCIA, sim ? "sim" : "nao"); } catch { /* só não lembra */ } };
  return (
    <>
      {atual && nova && (
        <details className="veredito versao-nova">
          <summary>{`Saiu a versão ${nova}. Você usa a ${atual}.`}</summary>
          <p><a href={`${REPOSITORIO}/releases/tag/v${nova}`}>Ver o que mudou</a></p>
          <p><b>Feche este app antes</b>, na janela em que ele roda. Depois cole este comando, que baixa, troca a versão e abre de novo:</p>
          <pre tabIndex={0}><code>{comandoPara(pacote)}</code></pre>
          {pacote && <p>Se você usa a pasta que baixou, troque-a pela <a href={enderecoDo(pacote)}>pasta nova</a>. O seu progresso fica no navegador e não se perde.</p>}
        </details>
      )}
      {children}
      {atual && <label className="versao"><input type="checkbox" checked={ligado} onChange={(e) => mudar(e.target.checked)} /> <span>{`Versão ${atual}. Avisar quando sair outra: o app pergunta ao GitHub, e o seu progresso não sai daqui.`}</span></label>}
    </>
  );
}
