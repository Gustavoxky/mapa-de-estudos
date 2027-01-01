"use client";
import { Baixar } from "@/componentes/Baixar";
import { Diagnostico } from "@/componentes/Diagnostico";
import { useLocal } from "@/lib/usar-local";

export function CenariosInicio() {
  const { situacao, diagnostico, conferir } = useLocal();
  return situacao === "site" ? <Baixar /> : <Diagnostico dados={diagnostico} conferir={conferir} />;
}
