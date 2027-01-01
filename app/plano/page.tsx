import { plano, semana } from "@/modulos/progresso/plano";

export const metadata = { title: "Plano" };

export default function Pagina() {
  return (
    <div className="coluna">
      <h1>Plano de sênior a pesquisador</h1>
      <p className="sub">
        De 12 a 15 horas por semana. Com menos tempo, estenda os prazos. Faça as entregas em problemas reais do seu
        trabalho: é o impacto que sustenta o nível, não o estudo.
      </p>
      <ol className="etapas">
        {plano.map((e) => (
          <li key={e.quando}><span>{e.quando}</span><div><h2>{e.titulo}</h2><p>{e.texto}</p></div></li>
        ))}
      </ol>
      <h2>Como dividir a semana</h2>
      <dl className="semana">
        {semana.map(([tempo, texto]) => <div key={tempo}><dt>{tempo}</dt><dd>{texto}</dd></div>)}
      </dl>
    </div>
  );
}
