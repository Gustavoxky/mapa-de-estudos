"use client";
import { useRouter } from "next/navigation";
import { AUDIO } from "@/modulos/comum/raiz";
import { useEffect, useRef, useState } from "react";
import type { Audio } from "@/modulos/aulas/audio";
import type { Secao } from "@/modulos/aulas/markdown";

type Props = {
  aula: { id: string; nome: string; trilha: string };
  audio: Audio;
  secoes: Secao[];
  proxima?: { id: string; nome: string };
};
type Guardado = { velocidade: number; seguir: boolean; posicoes: Record<string, number> };

const CHAVE = "mapa-estudos-audio";
const VELOCIDADES = [0.8, 1, 1.15, 1.3, 1.5, 1.75, 2];
let tocarAoAbrir: string | null = null; // a aula seguinte começa sozinha

function ler(): Guardado {
  const padrao = { velocidade: 1, seguir: true, posicoes: {} };
  try {
    const g = JSON.parse(localStorage.getItem(CHAVE) ?? "{}") as Partial<Guardado>;
    return {
      velocidade: VELOCIDADES.includes(g.velocidade!) ? g.velocidade! : 1,
      seguir: g.seguir !== false,
      posicoes: typeof g.posicoes === "object" && g.posicoes ? g.posicoes : {},
    };
  } catch {
    return padrao;
  }
}
function guardar(mudanca: Partial<Guardado>) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ ...ler(), ...mudanca }));
  } catch { /* sem espaço ou bloqueado: só não lembra */ }
}
const relogio = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function Ouvir({ aula, audio, secoes, proxima }: Props) {
  const som = useRef<HTMLAudioElement>(null);
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [tocando, setTocando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [tempo, setTempo] = useState(0);
  const [velocidade, setVelocidade] = useState(1);
  const [seguir, setSeguir] = useState(true);
  const salvo = useRef(0);

  const lembrar = (segundos: number) => {
    salvo.current = segundos;
    guardar({ posicoes: { ...ler().posicoes, [aula.id]: Math.floor(segundos) } });
  };
  const ir = (segundos: number) => {
    const alvo = Math.min(Math.max(segundos, 0), audio.duracao);
    som.current!.currentTime = alvo;
    setTempo(alvo);
    lembrar(alvo);
  };
  const tocar = () => {
    setFalhou(false);
    som.current!.play().catch((e: unknown) => {
      if (!(e instanceof DOMException && (e.name === "AbortError" || e.name === "NotAllowedError"))) setFalhou(true);
    });
  };
  const abrir = () => {
    const g = ler(), a = som.current!;
    setVelocidade(g.velocidade);
    setSeguir(g.seguir);
    a.defaultPlaybackRate = a.playbackRate = g.velocidade;
    const posicao = g.posicoes[aula.id] ?? 0;
    if (posicao > 5 && posicao < audio.duracao - 10) ir(posicao);
    setAberto(true);
    tocar();
  };

  useEffect(() => {
    if (tocarAoAbrir !== aula.id) return;
    tocarAoAbrir = null;
    abrir();
    // só ao chegar pela aula anterior
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Botões do fone, do teclado e da tela bloqueada
  useEffect(() => {
    if (!aberto || !("mediaSession" in navigator)) return;
    const m = navigator.mediaSession;
    m.metadata = new MediaMetadata({ title: aula.nome, artist: aula.trilha, album: "Mapa de estudos" });
    m.setActionHandler("play", tocar);
    m.setActionHandler("pause", () => som.current?.pause());
    m.setActionHandler("seekbackward", () => ir(som.current!.currentTime - 15));
    m.setActionHandler("seekforward", () => ir(som.current!.currentTime + 15));
    return () => {
      m.metadata = null;
      for (const a of ["play", "pause", "seekbackward", "seekforward"] as const) m.setActionHandler(a, null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto]);

  const terminar = () => {
    lembrar(0);
    if (!seguir || !proxima) return;
    tocarAoAbrir = proxima.id;
    router.push(`/aulas/${proxima.id}`);
  };
  const capitulos = audio.capitulos.flatMap((c) => {
    const nome = secoes.find((s) => s.id === c.secao)?.nome;
    return nome ? [{ ...c, nome }] : [];
  });
  const atual = capitulos.findLastIndex((c) => c.inicio <= tempo + 0.2);

  return (
    <section className={aberto ? "ouvir tocador" : "ouvir"} aria-label="Aula em áudio">
      <audio
        ref={som} src={`${AUDIO}/${aula.id}.m4a?v=${audio.versao}`} preload="none"
        onPlay={() => setTocando(true)} onPause={() => { setTocando(false); if (!som.current?.ended) lembrar(som.current?.currentTime ?? 0); }}
        onError={() => setFalhou(true)} onEnded={terminar}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          setTempo(t);
          if (Math.abs(t - salvo.current) >= 5) lembrar(t);
        }}
      />
      {!aberto ? (
        <button className="botao leve" onClick={abrir}>{`Ouvir a aula (${Math.max(1, Math.round(audio.duracao / 60))} min)`}</button>
      ) : (
        <div>
          <button onClick={() => ir(tempo - 15)} aria-label="Voltar 15 segundos">−15 s</button>
          <button className="principal" onClick={() => (tocando ? som.current!.pause() : tocar())}>{tocando ? "Pausar" : "Tocar"}</button>
          <button onClick={() => ir(tempo + 15)} aria-label="Avançar 15 segundos">+15 s</button>
          <input type="range" min={0} max={Math.floor(audio.duracao)} value={Math.floor(tempo)} aria-label="Posição na aula"
            aria-valuetext={`${relogio(tempo)} de ${relogio(audio.duracao)}`} onChange={(e) => ir(Number(e.target.value))} />
          <output>{`${relogio(tempo)} / ${relogio(audio.duracao)}`}</output>
          {capitulos.length > 0 && (
            <select className="capitulo" aria-label="Parte da aula" value={atual} onChange={(e) => {
              const c = capitulos[Number(e.target.value)];
              ir(c?.inicio ?? 0);
              if (c) document.getElementById(c.secao)?.scrollIntoView();
            }}>
              <option value={-1}>Início</option>
              {capitulos.map((c, i) => <option key={c.secao} value={i}>{c.nome}</option>)}
            </select>
          )}
          <select aria-label="Velocidade" value={velocidade} onChange={(e) => {
            const v = Number(e.target.value), a = som.current!;
            a.defaultPlaybackRate = a.playbackRate = v;
            setVelocidade(v);
            guardar({ velocidade: v });
          }}>
            {VELOCIDADES.map((v) => <option key={v} value={v}>{`${String(v).replace(".", ",")}×`}</option>)}
          </select>
          {proxima && (
            <label><input type="checkbox" checked={seguir} onChange={(e) => { setSeguir(e.target.checked); guardar({ seguir: e.target.checked }); }} />Seguir para a próxima</label>
          )}
          {falhou && <span role="alert">Não foi possível tocar o áudio.</span>}
        </div>
      )}
    </section>
  );
}
