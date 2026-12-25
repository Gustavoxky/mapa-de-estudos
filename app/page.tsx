import { Mapa } from "@/componentes/Mapa";
import { trilhas } from "@/lib/conteudo";

export default function Pagina() {
  const total = trilhas.reduce((n, t) => n + t.aulas.length, 0);
  return (
    <>
      <h1>Mapa de estudos</h1>
      <p className="sub">{`${trilhas.length} trilhas e ${total} aulas em português, com exercícios comentados. Toque em um tema para abrir.`}</p>
      <Mapa trilhas={trilhas.map((t) => ({
        id: t.id, nome: t.nome, grupo: t.grupo, temProjeto: t.projeto !== "",
        aulas: t.aulas.map(({ id, nome }) => ({ id, nome })),
      }))} />
    </>
  );
}
