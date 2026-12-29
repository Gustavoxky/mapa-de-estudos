import type { Metadata } from "next";
import { ListaExercicios } from "@/componentes/ListaExercicios";
import { exercicios } from "@/lib/exercicios";

export const metadata: Metadata = { title: "Exercícios", description: "Exercícios de Python e SQL corrigidos na hora, no navegador." };

export default function Pagina() {
  return (
    <div className="coluna">
      <h1>Exercícios</h1>
      <p className="sub">{`${exercicios.length} exercícios de código. Escreva a sua solução, confira na hora e peça uma dica se travar.`}</p>
      <ListaExercicios exercicios={exercicios.map(({ id, nome, nivel, tema }) => ({ id, nome, nivel, tema }))} />
    </div>
  );
}
