"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Executor } from "@/modulos/sandbox/Executor";
import type { Exemplo } from "@/modulos/sandbox/exemplos";
import type { Linguagem } from "@/modulos/sandbox/motor";

type Rascunho = { codigo: string; exemplo: string };
const CHAVE = "mapa-estudos-sandbox";
const ABAS: [Linguagem, string][] = [["python", "Python"], ["sql", "SQL"]];
const INICIO: Record<Linguagem, string> = {
  python: `# Escreva o que quiser e execute.
def fatorial(n):
    return 1 if n < 2 else n * fatorial(n - 1)

for n in range(1, 8):
    print(n, fatorial(n))`,
  sql: `-- O banco de exemplo já tem estas tabelas e linhas.
SELECT c.nome, count(p.id) AS pedidos, coalesce(sum(p.total), 0) AS total
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
GROUP BY c.id
ORDER BY total DESC;`,
};
const NOVOS = { python: { codigo: INICIO.python, exemplo: "" }, sql: { codigo: INICIO.sql, exemplo: "" } };
const simples = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function Sandbox({ exemplos, base }: { exemplos: Exemplo[]; base: string }) {
  const [aba, setAba] = useState<Linguagem>("python");
  const [rascunhos, setRascunhos] = useState<Record<Linguagem, Rascunho>>(NOVOS);
  const [lido, setLido] = useState(false);
  const [filtro, setFiltro] = useState("");
  const mesa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const g = JSON.parse(localStorage.getItem(CHAVE) ?? "{}");
      const bom = (r: unknown): r is Rascunho => typeof (r as Rascunho)?.codigo === "string" && typeof (r as Rascunho).exemplo === "string";
      setRascunhos({ python: bom(g.python) ? g.python : NOVOS.python, sql: bom(g.sql) ? g.sql : NOVOS.sql });
      if (g.aba === "sql") setAba("sql");
    } catch { /* guardado estragado: começa do zero */ }
    setLido(true);
  }, []);
  useEffect(() => {
    if (!lido) return;
    try { localStorage.setItem(CHAVE, JSON.stringify({ aba, ...rascunhos })); } catch { /* sem espaço: só não lembra */ }
  }, [lido, aba, rascunhos]);

  const { codigo, exemplo } = rascunhos[aba];
  const escolhido = exemplos.find((e) => e.id === exemplo && e.linguagem === aba);
  const original = escolhido?.codigo ?? INICIO[aba];
  const mudar = (r: Partial<Rascunho>) => setRascunhos((antes) => ({ ...antes, [aba]: { ...antes[aba], ...r } }));
  const daAba = exemplos.filter((e) => e.linguagem === aba);
  const palavras = simples(filtro).split(/\s+/).filter(Boolean);
  const visiveis = daAba.filter((e) => {
    const texto = simples(`${e.trilha} ${e.nome} ${e.codigo}`);
    return palavras.every((p) => texto.includes(p));
  });
  const trilhas = [...new Set(visiveis.map((e) => e.trilha))];

  const abrir = (id: string) => {
    if (id !== (escolhido?.id ?? "")) {
      if (codigo !== original && !confirm("Trocar de exemplo apaga o que você escreveu nesta aba. Trocar?")) return;
      mudar({ exemplo: id, codigo: daAba.find((e) => e.id === id)?.codigo ?? INICIO[aba] });
    }
    // no celular o editor fica abaixo da lista
    if (mesa.current && mesa.current.getBoundingClientRect().top > innerHeight / 2) mesa.current.scrollIntoView({ block: "start" });
  };

  return (
    <div className="sandbox">
      <div className="abas" role="group" aria-label="Linguagem">
        {ABAS.map(([l, nome]) => <button key={l} type="button" aria-pressed={aba === l} onClick={() => setAba(l)}>{nome}</button>)}
      </div>
      <section className="exemplos" aria-label="Exemplos das aulas">
        <h2>Exemplos das aulas</h2>
        <input type="search" value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Filtrar por tema ou código" aria-label="Filtrar exemplos" />
        <div className="lista" tabIndex={-1}>
          <button type="button" aria-pressed={!escolhido} onClick={() => abrir("")}>Código livre</button>
          {trilhas.map((t) => (
            <div key={t} role="group" aria-label={t}>
              <h3>{t}</h3>
              {visiveis.filter((e) => e.trilha === t).map((e) => (
                <button key={e.id} type="button" data-exemplo={e.id} aria-pressed={e.id === escolhido?.id} onClick={() => abrir(e.id)}>
                  {e.secao} <small>{e.aula.nome}</small>
                </button>
              ))}
            </div>
          ))}
          {!visiveis.length && <p>Nenhum exemplo com esse texto.</p>}
        </div>
      </section>
      <div className="mesa" ref={mesa}>
      {escolhido && <p className="origem">{escolhido.secao}, da aula <Link href={`/aulas/${escolhido.aula.id}`}>{escolhido.aula.nome}</Link></p>}
      <Executor key={`${aba}-${exemplo}`} linguagem={aba} original={original} codigo={codigo} aoMudar={(c) => mudar({ codigo: c })} />
      {aba === "sql" && (
        <details>
          <summary>Ver o banco de exemplo</summary>
          <p>Cada execução recomeça deste banco. O que você criar ou apagar vale até ela terminar.</p>
          <pre tabIndex={0}><code>{base}</code></pre>
        </details>
      )}
      </div>
    </div>
  );
}
