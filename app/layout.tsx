import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Barlow_Semi_Condensed, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { CampoBusca } from "@/modulos/navegacao/CampoBusca";
import { Copia } from "@/modulos/progresso/Copia";
import { Menu } from "@/modulos/navegacao/Menu";
import { trilhas } from "@/modulos/aulas/conteudo";
import { AUDIO } from "@/modulos/comum/raiz";
import "./globals.css";

const leitura = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--f-leitura" });
const titulo = Barlow_Semi_Condensed({ weight: "600", subsets: ["latin"], variable: "--f-titulo" });
const codigo = JetBrains_Mono({ subsets: ["latin"], variable: "--f-codigo" });

// Vale também para o código do sandbox: só este site, nada de fora. Fica na página porque o GitHub Pages não aceita cabeçalhos.
const DEV = process.env.NODE_ENV === "development";
const POLITICA = [
  "default-src 'self'", `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${DEV ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "worker-src 'self' blob:", `media-src 'self'${AUDIO.startsWith("https://") ? ` ${new URL(AUDIO).origin}` : ""}`,
  `connect-src 'self'${DEV ? " ws:" : ""}`, "object-src 'none'", "base-uri 'none'", "form-action 'self'",
].join("; ");

/** Quantos cartões tem cada aula, na ordem: basta para contar os vencidos sem levar os textos a toda página. */
const CARTOES = Object.fromEntries(trilhas.map((t) => [t.id, t.aulas.map((a) => a.cartoes.length)]));

export const viewport: Viewport = { themeColor: "#0f1211", colorScheme: "dark" };

export const metadata: Metadata = {
  title: { default: "Mapa de estudos", template: "%s · Mapa de estudos" },
  description: "Trilhas de engenharia, arquitetura, IA e segurança em português, com exercícios comentados e revisão espaçada.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${leitura.variable} ${titulo.variable} ${codigo.variable}`}>
      <head><meta httpEquiv="Content-Security-Policy" content={POLITICA} /></head>
      <body>
        <a className="pular" href="#conteudo">Pular para o conteúdo</a>
        <header>
          <Link className="marca" href="/">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19V9a4 4 0 0 1 4-4h6" /><circle cx="5" cy="19" r="2.5" /><circle cx="18" cy="5" r="2.5" /><path d="M5 14h8" /><circle cx="16" cy="14" r="2.5" /></svg>
            <span>Mapa de estudos</span>
          </Link>
          <Suspense fallback={<input type="search" placeholder="Buscar nas aulas" aria-label="Buscar nas aulas" disabled />}>
            <CampoBusca />
          </Suspense>
          <Menu cartoes={CARTOES} />
        </header>
        <main id="conteudo" tabIndex={-1}>{children}</main>
        <footer><Copia /></footer>
      </body>
    </html>
  );
}
