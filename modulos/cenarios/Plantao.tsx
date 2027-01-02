"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Baixar } from "@/modulos/cenarios/Baixar";
import { Diagnostico } from "@/modulos/cenarios/Diagnostico";
import { Mesa } from "@/modulos/cenarios/Mesa";
import type { Cenario } from "@/modulos/cenarios/cenarios";
import { duracao } from "@/modulos/cenarios/feitas";
import { observar, sortear, type Incidente } from "@/modulos/cenarios/incidentes";
import { Comparar, Escrever, Guardado, placar, vazios } from "@/modulos/cenarios/Relatorio";
import { partes, type Parte, type Textos } from "@/modulos/cenarios/relatorios";
import type { Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import type { Estado } from "@/modulos/cenarios/servidor/estado";
import { pedir, useLocal } from "@/modulos/cenarios/usar-local";
import { useMaquinas } from "@/modulos/cenarios/usar-maquinas";
import { anotar, guardarPlantao } from "@/modulos/progresso/progresso";
import { mudarProgresso, useProgresso } from "@/modulos/progresso/usar-progresso";

export type Chamado = Omit<Incidente, "nome" | "aula"> & Pick<Cenario, "nome" | "servicos"> & { /** O nome do cenário que sobe. */ roteiro: string; botoes: Cenario["acoes"]; pontos: Record<Parte, string[]>; aula?: { id: string; nome: string } };
/** O plantão em andamento. `vez` diz de qual subida das máquinas ele conta o tempo. `textos` é o relatório, e `revelado` diz que a causa já apareceu. */
type Turno = { id: string; vez?: string; inicio?: number; fim?: number; resolvido?: boolean; textos?: Textos; revelado?: "comparado" | "pulado"; citados?: string[] };
const CHAVE = "mapa-estudos-plantao";

function lerTurno(chamados: Chamado[]): Turno | null {
  try {
    const t = JSON.parse(localStorage.getItem(CHAVE) ?? "null");
    return chamados.some((c) => c.id === t?.id) ? t : null;
  } catch { return null; }
}

export function Plantao({ chamados, teoria }: { chamados: Chamado[]; teoria?: { id: string; nome: string } }) {
  const { situacao, diagnostico, conferir: diagnosticar } = useLocal();
  const local = situacao === "local", progresso = useProgresso();
  const [turno, setTurno] = useState<Turno | null>(null);
  const [aviso, setAviso] = useState("");
  const chamado = chamados.find((c) => c.id === turno?.id);
  const maquinas = useMaquinas(chamado?.cenario ?? null, local), { estado, fazendo, noAr, montando, erro, saida } = maquinas;
  const saiu = useRef(false);
  useEffect(() => { saiu.current = false; setTurno(lerTurno(chamados)); return () => { saiu.current = true; }; }, [chamados]);

  const mudar = (t: Turno | null) => {
    setTurno(t);
    try { if (t) localStorage.setItem(CHAVE, JSON.stringify(t)); else localStorage.removeItem(CHAVE); } catch { /* só não lembra */ }
  };
  const acabou = !!turno?.fim, revelado = acabou && (!turno.resolvido || !!turno.revelado), focar = useRef(false);

  // O relógio começa quando as máquinas ficam prontas e o problema foi provocado, e recomeça se forem outras.
  const provocada = useRef("");
  // As máquinas podem ser de outra causa, ou do roteiro, se a pessoa as trocou no meio do plantão.
  const trocadas = noAr && !montando && !!chamado && !turno?.fim && estado!.variante !== chamado.variante;
  const nova = !trocadas && noAr && !montando && !fazendo && turno && !acabou && turno.vez !== estado!.vez && !erro ? estado!.vez : null;
  useEffect(() => {
    if (nova === null || !chamado || provocada.current === nova) return;
    provocada.current = nova;
    const comecar = () => { if (!saiu.current) mudar({ id: chamado.id, vez: nova, inicio: Date.now() }); };
    if (chamado.provocar) void maquinas.agir(chamado.provocar).then((certo) => { if (certo) comecar(); });
    else comecar();
  }, [nova]); // eslint-disable-line react-hooks/exhaustive-deps

  const assumir = async () => {
    setAviso("");
    let escolhido: Chamado | null;
    try {
      const ids = [...new Set(chamados.map((c) => c.cenario))], estados: Estado[] = await Promise.all(ids.map(async (c) => (await pedir(`cenarios/${c}`)).json()));
      const pla = progresso?.pla ?? {}, ultimo = Object.entries(pla).sort(([, a], [, b]) => b.t - a.t)[0]?.[0];
      escolhido = sortear(chamados, { noAr: ids.filter((_, i) => estados[i]!.existe || estados[i]!.ocupado), resolvidos: Object.keys(pla).filter((k) => pla[k]!.v), ultimo }, Math.random());
    } catch (e) { return setAviso((e as Error).message); }
    if (!escolhido) return setAviso("Todos os cenários do plantão já estão no ar. Apague um deles para liberar o sorteio.");
    mudar({ id: escolhido.id });
    await maquinas.transmitir("subir", escolhido.cenario, escolhido.variante);
  };
  const terminar = (resolvido: boolean, fim: number) => {
    if (!turno || !chamado) return;
    mudar({ ...turno, fim, resolvido });
    const seg = Math.max(0, Math.round((fim - (turno.inicio ?? fim)) / 1000));
    mudarProgresso((p) => anotar(guardarPlantao(p, turno.id, { v: resolvido, seg, t: fim }), { id: chamado.cenario, tipo: "plantao", t: fim, ok: resolvido, seg }));
  };
  const revelar = (revelado: "comparado" | "pulado", citados: string[] = []) => {
    if (!turno || !chamado) return;
    const agora = Date.now(), todos = partes.flatMap((p) => chamado.pontos[p]), fim = turno.fim ?? agora;
    focar.current = !turno.revelado;
    mudar({ ...turno, revelado, citados });
    if (revelado === "comparado") mudarProgresso((p) => guardarPlantao(p, turno.id, { v: true, seg: Math.max(0, Math.round((fim - (turno.inicio ?? fim)) / 1000)), t: fim, r: { ...(turno.textos ?? vazios), faltou: todos.filter((x) => !citados.includes(x)), de: todos.length, t: agora } }));
  };
  const verificar = (c: Chamado) => maquinas.executar("observar", async () => {
    const clique = Date.now();
    setAviso("Vendo se o sintoma passou…");
    const repete = c.repetir !== undefined && !!c.provocar;
    const passa = (etapas: number[]) => async () => {
      if (saiu.current) throw new Error("");
      for (const etapa of etapas) if ((await (await pedir(`cenarios/${c.cenario}/conferir`, { etapa })).json() as Resposta).passou) return true;
      return false;
    };
    try {
      if (repete) {
        if ((await observar(passa([c.repetir!]), { prazo: 10, firme: 0 }, () => {})).resultado !== "resolvido") return setAviso("O problema continua.");
        await pedir(`cenarios/${c.cenario}/acao`, { acao: c.provocar });
      }
      const r = await observar(passa(c.etapas), c, (s) => setAviso(s === null ? (repete ? "O sintoma passou. Provoquei o problema de novo e estou vendo se o sistema aguenta…" : "Vendo se o sintoma passou…") : `Está bem há ${s} s. Precisa continuar assim por ${c.firme} s.`));
      setAviso(r.resultado === "continua" ? (repete ? "O sintoma tinha passado, mas o sistema não aguentou o mesmo problema de novo." : "O problema continua.") : r.resultado === "voltou" ? "Melhorou por alguns segundos, e o problema voltou." : "");
      if (r.resultado === "resolvido") terminar(true, repete ? clique : r.desde); // a espera da repetição não é da pessoa
    } catch (e) { setAviso(""); throw e; }
  });
  const encerrar = async () => {
    setAviso("");
    if (!noAr || await maquinas.transmitir("apagar")) mudar(null);
  };

  if (situacao === "site") return <Baixar />;
  const resolvidos = chamados.filter((c) => progresso?.pla?.[c.id]?.v);
  if (!turno || !chamado) {
    return (
      <>
        {local && diagnostico && !diagnostico.pronto && <Diagnostico dados={diagnostico} conferir={diagnosticar} />}
        <div className="acoes"><button type="button" className="botao" disabled={!diagnostico?.pronto || !progresso} onClick={assumir}>Assumir o plantão</button></div>
        <p className="sub">Na primeira vez, pode baixar até 200 MB. As máquinas ficam em uma rede própria, sem internet e sem portas abertas.</p>
        {(aviso || erro) && <p role="alert" className="veredito" data-passou={false}>{aviso || erro}</p>}
        {resolvidos.length > 0 && (
          <section className="cenarios">
            <h2>Resolvidos <small>{`${resolvidos.length} de ${chamados.length}`}</small></h2>
            <div className="lista">
              {resolvidos.map((c) => <Link key={c.id} className="item" href={`/cenarios/${c.cenario}`} prefetch={false}><b>{c.nome}</b> <small>{[`melhor tempo: ${duracao(progresso!.pla![c.id]!.seg)}`, ...(progresso!.pla![c.id]!.r ? [placar(progresso!.pla![c.id]!.r!)] : [])].join(" · ")}</small><p>{c.alerta}</p></Link>)}
            </div>
            {resolvidos.some((c) => progresso!.pla![c.id]!.r) && (
              <>
                <h2>Seus relatórios</h2>
                {resolvidos.map((c) => { const r = progresso!.pla![c.id]!.r; return r && <Guardado key={c.id} nome={c.nome} r={r} />; })}
              </>
            )}
          </section>
        )}
      </>
    );
  }
  return (
    <div className="cenario de-plantao">
      <div className="roteiro">
        <h2>Alerta</h2>
        <p className="alerta">{chamado.alerta}</p>
        <p><b>Resolvido quando:</b> {chamado.meta}</p>
        {trocadas && <p className="veredito">As máquinas no ar não são as deste plantão. Apague-as para encerrar e assuma outro.</p>}
        {!acabou && noAr && turno.inicio && !montando && !trocadas && (
          <>
            <p className="sub tempo">{`No ar há ${duracao((Date.now() - turno.inicio) / 1000)}. O sintoma pode levar até um minuto para aparecer.`}</p>
            <div className="acoes">
              <button type="button" className="botao" disabled={!!fazendo} onClick={() => verificar(chamado)}>{fazendo === "observar" ? "Observando…" : "Acho que resolvi"}</button>
              <button type="button" className="botao leve" disabled={!!fazendo} onClick={() => terminar(false, Date.now())}>Desistir e ver o que era</button>
            </div>
          </>
        )}
        <div role="status">{aviso && <p className="veredito">{aviso}</p>}</div>
        {acabou && (
          <section className="revelacao">
            <h2 key={String(revelado)} tabIndex={-1} ref={(h) => { if (h && focar.current) { focar.current = false; h.focus(); } }}>{turno.resolvido ? `Resolvido em ${duracao((turno.fim! - turno.inicio!) / 1000)}` : "O que era"}</h2>
            {!revelado && <Escrever textos={turno.textos ?? vazios} mudar={(textos) => mudar({ ...turno, textos })} comparar={() => revelar("comparado")} pular={() => revelar("pulado")} aula={teoria} />}
            {revelado && <>
            <h3>{chamado.nome}</h3>
            <p>{chamado.causa}</p>
            <Comparar pontos={chamado.pontos} textos={turno.revelado === "comparado" ? turno.textos : undefined} citados={turno.citados ?? []} marcar={(citados) => revelar("comparado", citados)} />
            <p>{chamado.variante ? <>O mesmo alerta tem outras causas. Uma delas está no cenário <Link href={`/cenarios/${chamado.cenario}`}>{chamado.roteiro}</Link>, com máquinas novas</> : <><Link href={`/cenarios/${chamado.cenario}`}>Continuar pelo roteiro</Link>, com estas mesmas máquinas</>}{chamado.aula && <>, ou ler a teoria em <Link href={`/aulas/${chamado.aula.id}`}>{chamado.aula.nome}</Link></>}.</p>
            </>}
          </section>
        )}
      </div>
      <Mesa id={chamado.cenario} servicos={chamado.servicos.map((s) => ({ ...s, papel: chamado.maquinas[s.id]! }))} acoes={chamado.botoes} maquinas={maquinas}>
        <div className="acoes">
          {montando && <p className="sub" role="status">{fazendo === "apagar" ? "Apagando as máquinas…" : "Subindo as máquinas…"}</p>}
          {!montando && estado && !noAr && !acabou && <button type="button" className="botao" disabled={!diagnostico?.pronto} onClick={() => maquinas.transmitir("subir", chamado.cenario, chamado.variante)}>Subir as máquinas</button>}
          {!montando && estado && (revelado || !noAr || erro || trocadas) && <button type="button" className={acabou ? "botao" : "botao leve"} disabled={!!fazendo} onClick={encerrar}>{noAr ? "Apagar as máquinas e encerrar" : "Encerrar o plantão"}</button>}
        </div>
        {erro && <p role="alert" className="veredito" data-passou={false}>{erro}</p>}
        {erro && saida && <pre className="registros" tabIndex={0} aria-label="Saída do Docker"><code>{saida}</code></pre>}
      </Mesa>
    </div>
  );
}

/** O convite na lista de cenários. */
export function ConvitePlantao({ ids }: { ids: string[] }) {
  const progresso = useProgresso(), n = ids.filter((id) => progresso?.pla?.[id]?.v).length;
  return (
    <Link className="item plantao" data-cor="rosa" href="/cenarios/plantao" prefetch={false}>
      <b>Plantão</b> <small>{`${ids.length} incidentes, um sorteado por vez`}{n > 0 && <span className="pronto">{` · ${n} de ${ids.length} resolvidos`}</span>}</small>
      <p>Você recebe só o alerta. Descubra o que houve, conserte e mantenha no ar.</p>
    </Link>
  );
}
