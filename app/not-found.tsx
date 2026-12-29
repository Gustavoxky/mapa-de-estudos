import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <div className="coluna">
      <h1>Página não encontrada</h1>
      <p className="sub">O endereço pode ter mudado.</p>
      <Link className="botao" href="/">Voltar ao mapa</Link>
    </div>
  );
}
