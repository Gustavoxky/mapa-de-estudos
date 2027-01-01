import { useEffect, useRef, useState, type ReactNode } from "react";
import { Registros } from "@/modulos/cenarios/Registros";
import { Terminal } from "@/modulos/cenarios/Terminal";
import type { Cenario } from "@/modulos/cenarios/cenarios";
import type { Maquinas } from "@/modulos/cenarios/usar-maquinas";

const LOGS = "logs";

/** As máquinas, com os botões, os logs e os terminais. `children` fica entre a lista e o painel. */
export function Mesa({ id, servicos, acoes, maquinas, children }: Pick<Cenario, "id" | "servicos" | "acoes"> & { maquinas: Maquinas; children?: ReactNode }) {
  const { estado, fazendo, noAr, montando, agir } = maquinas, vez = estado?.vez ?? "";
  // Os terminais são das máquinas de agora: outra subida começa sem nenhum.
  const [painelDe, setPainel] = useState<{ vez: string; abertos: string[]; aba: string }>({ vez: "", abertos: [], aba: LOGS });
  const abertos = painelDe.vez === vez ? painelDe.abertos : [], aba = painelDe.vez === vez ? painelDe.aba : LOGS;
  const painel = useRef<HTMLDivElement>(null);
  const [mostrar, setMostrar] = useState(0);
  // Com várias máquinas, o painel fica abaixo da parte visível: quem abre um terminal precisa vê-lo.
  useEffect(() => { if (mostrar) painel.current?.scrollIntoView({ block: "nearest" }); }, [mostrar]);
  const abrirAba = (nome: string) => setPainel({ vez, abertos, aba: nome });
  const abrirTerminal = (s: string) => { setPainel({ vez, abertos: abertos.includes(s) ? abertos : [...abertos, s], aba: s }); setMostrar((n) => n + 1); };

  return (
    <section className="mesa-cenario" aria-label="Máquinas do cenário">
      <h2>Máquinas</h2>
      <ul className="maquinas">
        {servicos.map((s) => {
          const situacao = estado?.servicos[s.id];
          return (
            <li key={s.id} data-estado={noAr ? situacao : undefined}>
              <div><b>{s.nome}</b> {noAr && <span>{situacao ?? "ausente"}</span>}<small>{s.papel}</small></div>
              {noAr && !montando && (
                <div className="comandos">
                  {situacao === "ligada" && <button type="button" onClick={() => abrirTerminal(s.id)} aria-label={`Abrir terminal de ${s.nome}`}>Terminal</button>}
                  {acoes.filter((a) => a.servico === s.id && a.quando === situacao).map((a) => (
                    <button key={a.id} type="button" disabled={!!fazendo} onClick={() => agir(a.id)} aria-label={`${a.nome} ${s.nome}`}>{a.nome}</button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {children}
      {estado && noAr && !montando && (
        <div className="consoles" ref={painel}>
          <div className="abas" role="group" aria-label="Painel">
            <button type="button" aria-pressed={aba === LOGS} onClick={() => abrirAba(LOGS)}>Logs</button>
            {abertos.map((s) => <button key={s} type="button" aria-pressed={aba === s} onClick={() => abrirAba(s)}>{s}</button>)}
          </div>
          <Registros cenario={id} chave={JSON.stringify([vez, estado.servicos])} visivel={aba === LOGS} />
          {abertos.map((s) => <Terminal key={`${vez}-${s}`} cenario={id} servico={s} visivel={aba === s} />)}
        </div>
      )}
    </section>
  );
}
