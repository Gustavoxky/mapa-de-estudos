import type { Metadata } from "next";
import { FiltroExercicios } from "@/modulos/exercicios/FiltroExercicios";
import { exercicios } from "@/modulos/exercicios/exercicios";

export const metadata: Metadata = { title: "Exercícios", description: "Exercícios de Python e SQL corrigidos na hora, no navegador." };

export default function Pagina() {
  return (
    <div className="coluna">
      <h1>Exercícios</h1>
      <p className="sub">Escreva a sua solução em Python ou SQL, confira na hora e peça uma dica se travar.</p>
      <FiltroExercicios exercicios={exercicios.map(({ id, nome, nivel, tema, cor }) => ({ id, nome, nivel, tema, cor }))} />
    </div>
  );
}
