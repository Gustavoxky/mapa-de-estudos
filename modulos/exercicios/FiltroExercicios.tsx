"use client";
import { useEffect, useState } from "react";
import { ListaExercicios, type ItemExercicio } from "@/modulos/exercicios/ListaExercicios";
import { simplificar } from "@/modulos/comum/texto";
import type { Nivel } from "@/modulos/exercicios/exercicios";
import { exercicioFeito, vazio } from "@/modulos/progresso/progresso";
import { useProgresso } from "@/modulos/progresso/usar-progresso";

const CHAVE = "mapa-estudos-filtro";
const NIVEIS: Nivel[] = ["fácil", "médio", "difícil"];
const LIMPO = { texto: "", tema: "", nivel: "", faltam: false };

/** O filtro vale até fechar a aba: voltar de um exercício não o desfaz. */
export function FiltroExercicios({ exercicios }: { exercicios: ItemExercicio[] }) {
  const progresso = useProgresso() ?? vazio;
  const [filtro, setFiltro] = useState(LIMPO);
  const temas = [...new Set(exercicios.map((e) => e.tema))];

  useEffect(() => {
    try {
      const g = JSON.parse(sessionStorage.getItem(CHAVE) ?? "{}");
      setFiltro({
        texto: typeof g.texto === "string" ? g.texto : "", tema: temas.includes(g.tema) ? g.tema : "",
        nivel: NIVEIS.includes(g.nivel) ? g.nivel : "", faltam: g.faltam === true,
      });
    } catch { /* guardado estragado: mostra todos */ }
    // só ao abrir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const mudar = (parte: Partial<typeof LIMPO>) => {
    const novo = { ...filtro, ...parte };
    setFiltro(novo);
    try { sessionStorage.setItem(CHAVE, JSON.stringify(novo)); } catch { /* só não lembra */ }
  };

  const palavras = simplificar(filtro.texto).split(/\s+/).filter(Boolean);
  const mostrar = (e: ItemExercicio) =>
    (!filtro.tema || e.tema === filtro.tema) && (!filtro.nivel || e.nivel === filtro.nivel)
    && (!filtro.faltam || !exercicioFeito(progresso, e.id)) && palavras.every((p) => simplificar(`${e.nome} ${e.tema}`).includes(p));
  const quantos = exercicios.filter(mostrar).length;
  return (
    <>
      <div className="filtro" role="group" aria-label="Filtrar exercícios">
        <input type="search" value={filtro.texto} onChange={(e) => mudar({ texto: e.target.value })} placeholder="Filtrar por nome" aria-label="Filtrar por nome" />
        <select value={filtro.tema} onChange={(e) => mudar({ tema: e.target.value })} aria-label="Tema">
          <option value="">Todos os temas</option>
          {temas.map((t) => <option key={t}>{t}</option>)}
        </select>
        <div className="abas" role="group" aria-label="Nível">
          {NIVEIS.map((n) => (
            <button key={n} type="button" aria-pressed={filtro.nivel === n} onClick={() => mudar({ nivel: filtro.nivel === n ? "" : n })}>{n}</button>
          ))}
        </div>
        <label><input type="checkbox" checked={filtro.faltam} onChange={(e) => mudar({ faltam: e.target.checked })} />Só os que faltam</label>
      </div>
      <p className="quantos">
        <span role="status">{quantos === exercicios.length ? `${quantos} exercícios` : `${quantos} de ${exercicios.length} exercícios`}</span>
        {quantos < exercicios.length && <button type="button" onClick={() => mudar(LIMPO)}>Limpar filtros</button>}
      </p>
      <div className="temas"><ListaExercicios exercicios={exercicios} mostrar={mostrar} /></div>
    </>
  );
}
