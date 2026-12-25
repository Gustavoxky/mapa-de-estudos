import { plano, semana } from "@/lib/plano";

export const metadata = { title: "Plano" };

export default function Pagina() {
  return (
    <div className="aula">
      <h1>Plano de sênior a pesquisador</h1>
      <p className="sub">
        De 12 a 15 horas por semana. Com menos tempo, estenda os prazos. Faça as entregas em problemas reais do seu
        trabalho: é o impacto que sustenta o nível, não o estudo.
      </p>
      {plano.map((e) => (
        <div className="sem" key={e.quando}><b>{e.quando}</b><div><b>{e.titulo}</b><p>{e.texto}</p></div></div>
      ))}
      <h2>Como dividir a semana</h2>
      {semana.map(([tempo, texto]) => <div className="sem" key={tempo}><b>{tempo}</b><p>{texto}</p></div>)}
    </div>
  );
}
