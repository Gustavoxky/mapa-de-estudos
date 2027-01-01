"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocal } from "@/modulos/cenarios/usar-local";

export const REPOSITORIO = "https://github.com/Gustavoxky/mapa-de-estudos";
const SITE = "https://gustavoxky.github.io/mapa-de-estudos";
export type Pacote = "macos-arm64" | "macos-x64" | "windows-x64" | "linux-x64" | "linux-arm64";
const PACOTES: [Pacote, string][] = [["macos-arm64", "Mac com Apple Silicon"], ["macos-x64", "Mac com Intel"], ["windows-x64", "Windows"], ["linux-x64", "Linux"], ["linux-arm64", "Linux em ARM"]];
export const enderecoDo = (p: Pacote) => `${REPOSITORIO}/releases/latest/download/mapa-de-estudos-${p}.zip`;

/** null em celular e tablet, que não rodam o app. O iPad se apresenta como Mac, mas tem tela de toque. */
export function pacoteDoNavegador(agente: string, toques = 0): Pacote | null {
  if (/android|iphone|ipad|mobile/i.test(agente) || (/macintosh/i.test(agente) && toques > 1)) return null;
  if (/windows/i.test(agente)) return "windows-x64";
  if (/macintosh|mac os/i.test(agente)) return "macos-arm64";
  return /aarch64|arm64/i.test(agente) ? "linux-arm64" : "linux-x64";
}

/** O sistema desta pessoa: undefined enquanto não se sabe. */
export function usePacote() {
  const [pacote, setPacote] = useState<Pacote | null | undefined>(undefined);
  useEffect(() => {
    const achado = pacoteDoNavegador(navigator.userAgent, navigator.maxTouchPoints);
    setPacote(achado);
    // só os navegadores baseados no Chromium contam qual é o processador do Mac
    const dados = (navigator as { userAgentData?: { getHighEntropyValues(nomes: string[]): Promise<{ architecture?: string }> } }).userAgentData;
    if (achado === "macos-arm64") dados?.getHighEntropyValues(["architecture"]).then((d) => { if (d.architecture === "x86") setPacote("macos-x64"); }, () => {});
  }, []);
  return pacote;
}
const nomeDe = (p: Pacote) => PACOTES.find(([id]) => id === p)![1];

/** Instala e também atualiza. */
export const comandoPara = (p?: Pacote | null) => (p?.startsWith("windows") ? `irm ${SITE}/instalar.ps1 | iex` : `curl -fsSL ${SITE}/instalar.sh | sh`);

/** O convite da página inicial. Só aparece no site: dentro do app local não há o que baixar. */
export function ConviteBaixar() {
  const { situacao } = useLocal(), pacote = usePacote();
  if (situacao !== "site" || pacote === undefined) return null;
  return (
    <aside className="convite">
      <p><b>Rode tudo na sua máquina.</b> {pacote ? "O mesmo app, mais servidores de verdade para derrubar e consertar." : "Abra este site no computador para baixar o app e subir servidores de teste."}</p>
      {pacote && <a className="botao" href={enderecoDo(pacote)}>{`Baixar para ${nomeDe(pacote)}`}</a>}
      {pacote && <Link href="/cenarios#baixar">Como abrir e outros sistemas</Link>}
    </aside>
  );
}

export function Baixar() {
  const pacote = usePacote();
  const mac = pacote?.startsWith("macos"), windows = pacote?.startsWith("windows");
  const comando = comandoPara(pacote);
  return (
    <section className="baixar" aria-labelledby="baixar">
      <h2 id="baixar">Rode tudo na sua máquina</h2>
      {pacote === null && <p>O app roda em computadores com macOS, Windows ou Linux. Abra esta página em um deles para baixar.</p>}
      {pacote && (
        <>
          <p>Baixe o app inteiro, pronto para usar. Ele abre no navegador, como este site, e consegue subir as máquinas de teste. Não precisa instalar mais nada para estudar; para as máquinas, precisa do <a href="https://docs.docker.com/get-started/get-docker/">Docker</a>.</p>
          <div className="acoes"><a className="botao" href={enderecoDo(pacote)}>{`Baixar para ${nomeDe(pacote)}`}</a></div>
          <ol>
            <li>Extraia o arquivo baixado.</li>
            <li>Abra <code>{windows ? "iniciar.bat" : mac ? "iniciar.command" : "iniciar.sh"}</code>. O app aparece no navegador.</li>
          </ol>
          {mac && <p className="sub">Na primeira vez, o macOS bloqueia o arquivo por não conhecer o autor. Vá a Ajustes do Sistema, Privacidade e Segurança, e escolha Abrir Mesmo Assim.</p>}
          {windows && <p className="sub">Na primeira vez, o Windows pode avisar que não conhece o autor. Escolha Mais informações e Executar assim mesmo.</p>}
          <h3>Ou com um comando</h3>
          <p>{`Cole no ${windows ? "PowerShell" : "Terminal"}. Ele baixa, confere e já abre o app, sem o aviso do sistema.`}</p>
          <pre tabIndex={0}><code>{comando}</code></pre>
        </>
      )}
      <p className="outros">Todos os pacotes: {PACOTES.map(([id, nome], i) => <span key={id}>{i > 0 && ", "}<a href={enderecoDo(id)}>{nome}</a></span>)}. <a href={REPOSITORIO}>Ver o código</a>.</p>
      <p className="sub">O progresso deste site não passa sozinho: use Baixar uma cópia, no rodapé, e restaure-a no app.</p>
    </section>
  );
}
