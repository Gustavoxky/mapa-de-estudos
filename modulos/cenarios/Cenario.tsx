"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Ajuda } from "@/modulos/cenarios/Ajuda";
import { Baixar } from "@/modulos/cenarios/Baixar";
import { Diagnostico } from "@/modulos/cenarios/Diagnostico";
import { Registros } from "@/modulos/cenarios/Registros";
import { Terminal } from "@/modulos/cenarios/Terminal";
import type { Cenario as Dados } from "@/modulos/cenarios/cenarios";
import type { Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import type { Estado } from "@/modulos/cenarios/servidor/estado";
import { comAjudas, duracao, guardarFeitas, guardarPreferencia, lerFeitas, lerPreferencia, passarEtapa, useFeitosAntes, type Feitas } from "@/modulos/cenarios/feitas";
import { acompanhar, pedir, useLocal } from "@/modulos/cenarios/usar-local";

const LOGS = "logs";

export function Cenario({ cenario }: { cenario: Dados }) {
  const { situacao, diagnostico, conferir: diagnosticar } = useLocal();
  const [estado, setEstado] = useState<Estado | null>(null);
  const [fazendo, setFazendo] = useState<string | null>(null);
  const [saida, setSaida] = useState("");
  const [erro, setErro] = useState("");
  const [feitas, setFeitas] = useState<Feitas>({ vez: "", etapas: [] });
  const [respostas, setRespostas] = useState<Record<number, Resposta>>({});
  const [abertos, setAbertos] = useState<string[]>([]);
  const [aba, setAba] = useState(LOGS);
  const painel = useRef<HTMLDivElement>(null);
  const [mostrar, setMostrar] = useState(0);
  // Com várias máquinas, o painel fica abaixo da parte visível: quem abre um terminal precisa vê-lo.
  useEffect(() => { if (mostrar) painel.current?.scrollIntoView({ block: "nearest" }); }, [mostrar]);
  const local = situacao === "local", { id } = cenario;

  const atualizar = useCallback(() => pedir(`cenarios/${id}`).then((r) => r.json()).then(setEstado, () => setEstado(null)), [id]);
  const [semAjuda, setSemAjuda] = useState(false);
  useEffect(() => { setFeitas(lerFeitas(id)); setSemAjuda(lerPreferencia()); }, [id]);
  useFeitosAntes(useMemo(() => [{ id, etapas: cenario.etapas.length }], [id, cenario]));
  useEffect(() => {
    if (!local) return;
    void atualizar();
    const t = setInterval(() => { if (!document.hidden) void atualizar(); }, 3000);
    return () => clearInterval(t);
  }, [local, atualizar]);

  const executar = async (nome: string, acao: () => Promise<void>) => {
    setErro("");
    setFazendo(nome);
    try { await acao(); } catch (e) { setErro((e as Error).message); }
    await atualizar();
    setFazendo(null);
  };
  const transmitir = (nome: "subir" | "apagar") => executar(nome, async () => {
    setSaida("");
    setRespostas({});
    setAbertos([]);
    setAba(LOGS);
    const certo = await acompanhar(await pedir(`cenarios/${id}/${nome}`, {}), (t) => setSaida((s) => (s + t).slice(-20_000)));
    if (!certo) throw new Error(nome === "subir" ? "O cenário não subiu. Veja a saída do Docker abaixo." : "O Docker não conseguiu apagar tudo. Veja a saída abaixo.");
    setSaida("");
  });
  const agir = (acao: string) => executar(acao, async () => { await pedir(`cenarios/${id}/acao`, { acao }); });
  const mudarFeitas = (novas: Feitas) => { setFeitas(novas); guardarFeitas(id, novas); };
  const conferir = (etapa: number) => executar(`etapa-${etapa}`, async () => {
    const r: Resposta = await (await pedir(`cenarios/${id}/conferir`, { etapa })).json();
    setRespostas((antes) => ({ ...antes, [etapa]: r }));
    if (!r.passou || !estado) return;
    mudarFeitas(passarEtapa(id, feitas.vez === estado.vez ? feitas : { vez: estado.vez, etapas: [] }, etapa, cenario.etapas.length, Date.now()));
  });
  const abrirTerminal = (servico: string) => { setAbertos((a) => (a.includes(servico) ? a : [...a, servico])); setAba(servico); setMostrar((n) => n + 1); };

  const noAr = local && !!estado?.existe;
  const montando = fazendo === "subir" || fazendo === "apagar" || !!estado?.ocupado;
  const prontas = noAr && feitas.vez === estado.vez ? feitas.etapas : [];
  const atual = cenario.etapas.findIndex((_, i) => !prontas.includes(i));

  // Máquinas novas: começa outra subida, no modo escolhido.
  const nova = noAr && !montando && !fazendo && feitas.vez !== estado.vez ? estado.vez : null;
  useEffect(() => {
    if (nova === null) return;
    const novas: Feitas = { vez: nova, etapas: [], ...(lerPreferencia() && { semAjuda: { inicio: Date.now(), ajudas: [] } }) };
    setFeitas(novas);
    guardarFeitas(id, novas);
  }, [nova, id]);
  const desafio = noAr && !montando && feitas.vez === estado.vez ? feitas.semAjuda : undefined;
  const esconder = local && (desafio !== undefined || (semAjuda && (!noAr || montando || nova !== null)));
  const pedidas = (i: number) => ({ pistas: desafio?.ajudas.filter((a) => a.startsWith(`${i}-p`)).length ?? 0, comandos: !!desafio?.ajudas.includes(`${i}-c`) });
  const pedirAjuda = (i: number, qual: "pista" | "comandos") => desafio && mudarFeitas({ ...feitas, semAjuda: { ...desafio, ajudas: [...desafio.ajudas, qual === "pista" ? `${i}-p${pedidas(i).pistas}` : `${i}-c`] } });
  const mostrarTudo = () => { const { semAjuda: _, ...resto } = feitas; mudarFeitas(resto); };

  return (
    <div className="cenario">
      <div className="roteiro">
        {situacao === "site" && <Baixar />}
        {local && diagnostico && !diagnostico.pronto && <Diagnostico dados={diagnostico} conferir={diagnosticar} />}
        <h2>Etapas</h2>
        {desafio && !desafio.fim && (
          <p className="desafio">
            <span>{`Sem ajuda: ${duracao((Date.now() - desafio.inicio) / 1000)}, ${desafio.ajudas.length === 0 ? "nenhuma ajuda pedida" : `${desafio.ajudas.length} ${desafio.ajudas.length === 1 ? "ajuda pedida" : "ajudas pedidas"}`}`}</span>
            <button type="button" onClick={mostrarTudo}>Mostrar tudo e sair do modo</button>
          </p>
        )}
        <ol className="passos">
          {cenario.etapas.map((e, i) => {
            const r = respostas[i], feita = prontas.includes(i);
            return (
              <li key={e.titulo} className={feita ? "feita" : undefined} aria-current={noAr && i === atual ? "step" : undefined}>
                <h3>{e.titulo}{feita && <span className="oculto"> (concluída)</span>}</h3>
                <p>{e.objetivo}</p>
                <Ajuda etapa={e} pedidas={esconder ? pedidas(i) : undefined} pedir={desafio && !desafio.fim ? (qual) => pedirAjuda(i, qual) : undefined} />
                {local && <button type="button" className={i === atual ? "botao" : "botao leve"} disabled={!noAr || !!fazendo} onClick={() => conferir(i)}>{fazendo === `etapa-${i}` ? "Conferindo…" : "Conferir"}</button>}
                <div role="status">{r && <p className="veredito" data-passou={r.passou}>{r.texto}</p>}</div>
                {feita && <p className="pensar"><b>Para pensar:</b> {e.pensar}</p>}
              </li>
            );
          })}
        </ol>
        {prontas.length === cenario.etapas.length && <p className="veredito" data-passou>{`Cenário concluído${desafio?.fim ? ` ${comAjudas(desafio.ajudas.length)}, em ${duracao((desafio.fim - desafio.inicio) / 1000)}` : ""}.`} Ele já conta no seu progresso, e você pode apagar as máquinas.</p>}
      </div>

      <section className="mesa-cenario" aria-label="Máquinas do cenário">
        <h2>Máquinas</h2>
        <ul className="maquinas">
          {cenario.servicos.map((s) => {
            const situacaoDela = estado?.servicos[s.id];
            return (
              <li key={s.id} data-estado={noAr ? situacaoDela : undefined}>
                <div><b>{s.nome}</b> {noAr && <span>{situacaoDela ?? "ausente"}</span>}<small>{s.papel}</small></div>
                {noAr && !montando && (
                  <div className="comandos">
                    {situacaoDela === "ligada" && <button type="button" onClick={() => abrirTerminal(s.id)} aria-label={`Abrir terminal de ${s.nome}`}>Terminal</button>}
                    {cenario.acoes.filter((a) => a.servico === s.id && a.quando === situacaoDela).map((a) => (
                      <button key={a.id} type="button" disabled={!!fazendo} onClick={() => agir(a.id)} aria-label={`${a.nome} ${s.nome}`}>{a.nome}</button>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {local && !noAr && !montando && (
          <label className="sem-ajuda">
            <input type="checkbox" checked={semAjuda} onChange={(e) => { setSemAjuda(e.target.checked); guardarPreferencia(e.target.checked); }} />
            <span><b>Sem ajuda</b><small>Pistas e comandos só aparecem quando você pedir. O tempo e as ajudas ficam anotados.</small></span>
          </label>
        )}
        {local && (
          <div className="acoes">
            {!noAr && <button type="button" className="botao" disabled={!diagnostico?.pronto || montando} onClick={() => transmitir("subir")}>{montando ? "Subindo…" : "Subir o cenário"}</button>}
            {(noAr || fazendo === "apagar") && <button type="button" className="botao leve" disabled={montando || !!fazendo} onClick={() => transmitir("apagar")}>{fazendo === "apagar" ? "Apagando…" : fazendo === "subir" ? "Subindo…" : "Apagar o cenário"}</button>}
          </div>
        )}
        {local && diagnostico && !diagnostico.pronto && !noAr && <p className="sub">O botão fica disponível quando o Docker estiver pronto.</p>}
        {local && !noAr && !montando && diagnostico?.pronto && <p className="sub">{`Baixa ${cenario.download}. As máquinas ficam em uma rede própria, sem internet e sem portas abertas.`}</p>}
        {erro && <p role="alert" className="veredito" data-passou={false}>{erro}</p>}
        {saida && <pre className="registros" tabIndex={0} aria-label="Saída do Docker"><code>{saida}</code></pre>}
        {noAr && !montando && (
          <div className="consoles" ref={painel}>
            <div className="abas" role="group" aria-label="Painel">
              <button type="button" aria-pressed={aba === LOGS} onClick={() => setAba(LOGS)}>Logs</button>
              {abertos.map((s) => <button key={s} type="button" aria-pressed={aba === s} onClick={() => setAba(s)}>{s}</button>)}
            </div>
            <Registros cenario={id} chave={JSON.stringify([estado.vez, estado.servicos])} visivel={aba === LOGS} />
            {abertos.map((s) => <Terminal key={`${estado.vez}-${s}`} cenario={id} servico={s} visivel={aba === s} />)}
          </div>
        )}
      </section>
    </div>
  );
}
