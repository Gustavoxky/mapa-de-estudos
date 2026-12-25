import { Suspense } from "react";
import { Resultados } from "@/componentes/Resultados";

export const metadata = { title: "Busca" };

export default function Pagina() {
  return <Suspense fallback={<h1>Busca</h1>}><Resultados /></Suspense>;
}
