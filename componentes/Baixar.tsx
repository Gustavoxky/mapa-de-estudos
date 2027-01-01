"use client";
import { useEffect, useState } from "react";

const ZIP = "https://github.com/Gustavoxky/mapa-de-estudos/archive/refs/heads/main.zip";
type So = "macos" | "windows" | "linux";
const SISTEMAS: [So, string][] = [["macos", "macOS"], ["windows", "Windows"], ["linux", "Linux"]];

export function sistemaDoNavegador(agente: string): So {
  return /windows/i.test(agente) ? "windows" : /mac os|macintosh|iphone|ipad/i.test(agente) ? "macos" : "linux";
}

/** Como levar o app para a própria máquina. O navegador não pode iniciar o que baixou: esse passo é da pessoa. */
export function Baixar() {
  const [so, setSo] = useState<So>("macos");
  useEffect(() => setSo(sistemaDoNavegador(navigator.userAgent)), []);
  return (
    <section className="baixar" aria-labelledby="baixar">
      <h2 id="baixar">Rode na sua máquina</h2>
      <p>Os cenários criam contêineres, e uma página da internet não pode fazer isso. Baixe o app, que é este mesmo site com o código aberto, e inicie-o aí.</p>
      <div className="acoes">
        <a className="botao" href={ZIP}>Baixar o app (.zip)</a>
        <a className="botao leve" href="https://github.com/Gustavoxky/mapa-de-estudos">Ver o código</a>
      </div>
      <div className="abas" role="group" aria-label="Sistema">
        {SISTEMAS.map(([id, nome]) => <button key={id} type="button" aria-pressed={so === id} onClick={() => setSo(id)}>{nome}</button>)}
      </div>
      <ol>
        <li>Instale o <a href="https://nodejs.org/pt/download">Node.js</a> 20.9 ou mais novo. Para os cenários, instale também o <a href="https://docs.docker.com/get-started/get-docker/">Docker</a>.</li>
        <li>Extraia o <code>.zip</code>.</li>
        {so === "macos" && <li>Abra <code>iniciar.command</code>. Se o macOS bloquear o arquivo, vá a Ajustes do Sistema, Privacidade e Segurança, e escolha Abrir Mesmo Assim.</li>}
        {so === "windows" && <li>Abra <code>iniciar.bat</code>. Se o Windows avisar que protegeu o computador, escolha Mais informações e Executar assim mesmo.</li>}
        {so === "linux" && <li>Na pasta extraída, execute <code>sh iniciar.sh</code>.</li>}
        <li>O navegador abre o app. A primeira vez demora alguns minutos e precisa de internet.</li>
      </ol>
      <p className="sub">O progresso deste site não passa sozinho: use Baixar uma cópia, no rodapé, e restaure-a no app local.</p>
    </section>
  );
}
