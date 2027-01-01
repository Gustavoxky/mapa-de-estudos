"use client";
import { Baixar } from "@/componentes/cenarios/Baixar";
import { Diagnostico } from "@/componentes/cenarios/Diagnostico";
import { useLocal } from "@/lib/usar-local";

export function CenariosInicio() {
  const { situacao, diagnostico, conferir } = useLocal();
  return situacao === "site" ? <Baixar /> : <Diagnostico dados={diagnostico} conferir={conferir} />;
}
