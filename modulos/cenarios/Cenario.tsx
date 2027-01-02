"use client";
import { useEffect, useMemo, useState } from "react";
import { Ajuda } from "@/modulos/cenarios/Ajuda";
import { Baixar } from "@/modulos/cenarios/Baixar";
import { Diagnostico } from "@/modulos/cenarios/Diagnostico";
import { Mesa } from "@/modulos/cenarios/Mesa";
import { Pensar } from "@/modulos/cenarios/Pensar";
import type { Referencia } from "@/modulos/cenarios/respostas";
import type { Cenario as Dados } from "@/modulos/cenarios/cenarios";
import type { Resposta } from "@/modulos/cenarios/servidor/conferencias/resposta";
import { comAjudas, duracao, guardarFeitas, guardarPreferencia, lerFeitas, lerPreferencia, passarEtapa, useFeitosAntes, type Feitas } from "@/modulos/cenarios/feitas";
import { cenarioFeito, cenariosVencidos, diasParaVoltar } from "@/modulos/progresso/progresso";
import { useProgresso } from "@/modulos/progresso/usar-progresso";
import { pedir, useLocal } from "@/modulos/cenarios/usar-local";
import { useMaquinas } from "@/modulos/cenarios/usar-maquinas";

export function Cenario({ cenario, respostas: referencias }: { cenario: Dados; respostas?: Referencia[] }) {
  const { situacao, diagnostico, conferir: diagnosticar } = useLocal();
  const local = situacao === "local", { id } = cenario;
  const maquinas = useMaquinas(id, local), { estado, fazendo, saida, erro, noAr, montando } = maquinas;
  const [feitas, setFeitas] = useState<Feitas>({ vez: "", etapas: [] });
  const [respostas, setRespostas] = useState<Record<number, Resposta>>({});
  // Um cenário vencido já vem no modo sem ajuda, até a pessoa escolher outra coisa.
  const progresso = useProgresso(), vencido = !!progresso && cenariosVencidos(progresso, Date.now()).includes(id), volta = progresso && diasParaVoltar(progresso, id, Date.now());
  const [preferencia, setPreferencia] = useState(false), [escolha, setEscolha] = useState<boolean | null>(null);
  const semAjuda = escolha ?? (preferencia || vencido);
  useEffect(() => { setFeitas(lerFeitas(id)); setPreferencia(lerPreferencia()); setEscolha(null); }, [id]);
  useFeitosAntes(useMemo(() => [{ id, etapas: cenario.etapas.length }], [id, cenario]));
  const transmitir = (nome: "subir" | "apagar") => { setRespostas({}); return maquinas.transmitir(nome); };
  const mudarFeitas = (novas: Feitas) => { setFeitas(novas); guardarFeitas(id, novas); };
  const conferir = (etapa: number) => maquinas.executar(`etapa-${etapa}`, async () => {
    const r: Resposta = await (await pedir(`cenarios/${id}/conferir`, { etapa })).json();
    setRespostas((antes) => ({ ...antes, [etapa]: r }));
    if (!r.passou || !estado) return;
    mudarFeitas(passarEtapa(id, feitas.vez === estado.vez ? feitas : { vez: estado.vez, etapas: [] }, etapa, cenario.etapas.length, Date.now()));
  });
  const prontas = noAr && feitas.vez === estado?.vez ? feitas.etapas : [];
  const atual = cenario.etapas.findIndex((_, i) => !prontas.includes(i));

  // No ar, mas com outra causa: nem as etapas nem as pistas valem para elas.
  const dePlantao = noAr && !!estado?.variante;
  // Máquinas novas: começa outra subida, no modo escolhido.
  const nova = !dePlantao && noAr && !montando && !fazendo && feitas.vez !== estado!.vez ? estado!.vez : null;
  useEffect(() => {
    if (nova === null) return;
    const novas: Feitas = { vez: nova, etapas: [], inicio: Date.now(), ...(semAjuda && { semAjuda: { inicio: Date.now(), ajudas: [] } }) };
    setFeitas(novas);
    guardarFeitas(id, novas);
  }, [nova, id]); // eslint-disable-line react-hooks/exhaustive-deps
  const desafio = noAr && !montando && feitas.vez === estado?.vez ? feitas.semAjuda : undefined;
  const esconder = local && (desafio !== undefined || (semAjuda && (!noAr || montando || nova !== null)));
  // As perguntas entregam parte da solução: fora da subida em que a etapa passou, só para quem já concluiu e não vai refazer agora.
  const reler = !!progresso && cenarioFeito(progresso, id) && !vencido && !esconder && !noAr && !montando;
  const pedidas = (i: number) => ({ pistas: desafio?.ajudas.filter((a) => a.startsWith(`${i}-p`)).length ?? 0, comandos: !!desafio?.ajudas.includes(`${i}-c`) });
  const pedirAjuda = (i: number, qual: "pista" | "comandos") => desafio && mudarFeitas({ ...feitas, semAjuda: { ...desafio, ajudas: [...desafio.ajudas, qual === "pista" ? `${i}-p${pedidas(i).pistas}` : `${i}-c`] } });
  const mostrarTudo = () => { const { semAjuda: _, ...resto } = feitas; mudarFeitas(resto); };

  return (
    <div className="cenario">
      <div className="roteiro">
        {situacao === "site" && <Baixar />}
        {local && diagnostico && !diagnostico.pronto && <Diagnostico dados={diagnostico} conferir={diagnosticar} />}
        {vencido && <p className="veredito">{`Hora de refazer este cenário, agora sem ajuda.${prontas.length === cenario.etapas.length ? " Apague as máquinas e suba de novo para começar do zero." : ""}`}</p>}
        {dePlantao && <p className="veredito">As máquinas no ar são de um plantão, e não deste roteiro. Apague-as e suba o cenário para fazer as etapas.</p>}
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
              <li key={e.titulo} className={feita ? "feita" : undefined} aria-current={noAr && !dePlantao && i === atual ? "step" : undefined}>
                <h3>{e.titulo}{feita && <span className="oculto"> (concluída)</span>}</h3>
                <p>{e.objetivo}</p>
                <Ajuda etapa={e} pedidas={esconder ? pedidas(i) : undefined} pedir={desafio && !desafio.fim ? (qual) => pedirAjuda(i, qual) : undefined} />
                {local && <button type="button" className={i === atual ? "botao" : "botao leve"} disabled={!noAr || dePlantao || !!fazendo} onClick={() => conferir(i)}>{fazendo === `etapa-${i}` ? "Conferindo…" : "Conferir"}</button>}
                <div role="status">{r && <p className="veredito" data-passou={r.passou}>{r.texto}</p>}</div>
                {(feita || reler) && <Pensar id={`pensar:${id}:${i}`} pergunta={e.pensar} referencia={referencias?.[i]} />}
              </li>
            );
          })}
        </ol>
        {prontas.length === cenario.etapas.length && !vencido && <p className="veredito" data-passou>{`Cenário concluído${desafio?.fim ? ` ${comAjudas(desafio.ajudas.length)}, em ${duracao((desafio.fim - desafio.inicio) / 1000)}` : ""}.`}{` Ele já conta no seu progresso${volta ? ` e volta para a revisão em ${volta} ${volta === 1 ? "dia" : "dias"}` : ""}. Você pode apagar as máquinas.`}</p>}
      </div>

      <Mesa id={id} servicos={cenario.servicos} acoes={dePlantao ? [] : cenario.acoes} maquinas={maquinas}>
        {local && !noAr && !montando && (
          <label className="sem-ajuda">
            <input type="checkbox" checked={semAjuda} onChange={(e) => { setEscolha(e.target.checked); guardarPreferencia(e.target.checked); }} />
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
      </Mesa>
    </div>
  );
}
