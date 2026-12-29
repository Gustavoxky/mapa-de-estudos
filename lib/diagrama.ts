import { renderMermaidSVG } from "beautiful-mermaid";

/** Largura útil da aula: um diagrama um pouco maior encolhe até a letra de 13 px; além disso, rola. */
const COLUNA = 676;

const escapar = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A primeira linha do bloco, "%% frase", é a legenda, o texto para leitor de tela e a fala do áudio. */
export function legenda(fonte: string): string {
  const m = /^%% (.+)/.exec(fonte);
  if (!m) throw new Error(`diagrama sem legenda "%% ..." na primeira linha: ${fonte.slice(0, 60)}`);
  return m[1]!;
}

/** Mermaid → SVG no build. As cores vêm do CSS, com a cor da trilha. */
export function desenhar(fonte: string): string {
  const texto = legenda(fonte);
  const svg = renderMermaidSVG(fonte.replace(/^%%.*\n/, ""), { transparent: true, padding: 4, nodeSpacing: 22, layerSpacing: 34 })
    .replace(/<style>[\s\S]*?<\/style>/, "") // as regras dela valeriam para a página toda e buscariam uma fonte de fora
    .replace(/<svg [^>]*?viewBox="0 0 ([\d.]+) ([\d.]+)"[^>]*>/, (_, l: string, a: string) =>
      `<svg viewBox="0 0 ${l} ${a}" width="${Math.ceil(Number(l) * Math.max(1, Math.min(1.15, COLUNA / Number(l))))}" role="img" aria-label="${escapar(texto)}">`)
    // a ponta de trás vem virada para dentro da linha: usa o mesmo desenho da ponta da frente
    .replace(/(<marker id="arrowhead-start"[^>]*?)refX="1"([^>]*>\s*<polygon points=)"[^"]*"/, '$1refX="7"$2"0 0, 8 2.5, 0 5"')
    .replace(/\n\s*/g, "");
  return `<figure class="diagrama"><div class="rolagem" tabindex="0">${svg}</div><figcaption>${escapar(texto)}</figcaption></figure>\n`;
}
