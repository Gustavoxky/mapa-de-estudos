"use client";
import { Baixar } from "@/modulos/cenarios/Baixar";
import { Diagnostico } from "@/modulos/cenarios/Diagnostico";
import { useLocal } from "@/modulos/cenarios/usar-local";

export function CenariosInicio() {
  const { situacao, diagnostico, conferir } = useLocal();
  return situacao === "site" ? <Baixar /> : <Diagnostico dados={diagnostico} conferir={conferir} />;
}
