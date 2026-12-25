import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { CampoBusca } from "@/componentes/CampoBusca";
import { Menu } from "@/componentes/Menu";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--inter" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--grotesk" });

export const metadata: Metadata = {
  title: { default: "Mapa de estudos", template: "%s · Mapa de estudos" },
  description: "Trilhas de engenharia, arquitetura, IA e segurança em português, com exercícios comentados e revisão espaçada.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${grotesk.variable}`}>
      <body>
        <header>
          <Menu />
          <Suspense fallback={<input type="search" placeholder="Buscar nas aulas" aria-label="Buscar nas aulas" disabled />}>
            <CampoBusca />
          </Suspense>
        </header>
        <main>{children}</main>
        <footer>Progresso salvo neste navegador</footer>
      </body>
    </html>
  );
}
