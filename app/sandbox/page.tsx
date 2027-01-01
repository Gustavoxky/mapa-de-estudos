import { readFileSync } from "node:fs";
import type { Metadata } from "next";
import { Sandbox } from "@/modulos/sandbox/Sandbox";
import { exemplos } from "@/modulos/sandbox/exemplos";

export const metadata: Metadata = { title: "Sandbox", description: "Rode e altere os exemplos das aulas em Python e SQL, sem instalar nada." };

export default function Pagina() {
  return (
    <>
      <h1>Sandbox</h1>
      <p className="sub">Rode e altere os exemplos das aulas, ou escreva os seus. Tudo executa no seu navegador: o código não é enviado a nenhum servidor e não acessa a internet.</p>
      <Sandbox exemplos={exemplos} base={readFileSync("public/sandbox/base.sql", "utf8")} />
    </>
  );
}
