import { describe, expect, it } from "vitest";
import { lerAulas, trilhas } from "@/modulos/aulas/conteudo";
import { exemplos } from "@/modulos/sandbox/exemplos";
import { roteiro } from "@/modulos/aulas/narracao";

describe("exemplos executáveis", () => {
  it("marca Python e SQL, menos os trechos e as outras linguagens", () => {
    const [aula] = lerAulas("t", "## A\n\n```python\nprint(1)\n```\n\n```sql trecho\nWHERE x\n```\n\n```bash\nls\n```\n");
    expect(aula!.html.match(/data-executar="\w+"/g)).toEqual(['data-executar="python"']);
    expect(aula!.html).toContain("WHERE");
  });

  it("a demonstração fica fora da leitura e da voz", () => {
    const [aula] = lerAulas("t", "## A\n\n```python\nx = 1\n```\n\n```python saida\nprint(x < 2)\n```\n");
    expect(aula!.html).toContain('<div class="demonstracao" hidden>print(x &lt; 2)</div>');
    expect(roteiro(aula!, "T", 1).filter((t) => t.texto.includes("Python"))).toHaveLength(1);
    expect(exemplos.find((e) => e.codigo.includes("class Balde"))!.codigo).toContain("balde.permitir(agora)");
  });

  it("a página do sandbox lista exatamente os que têm botão nas aulas", () => {
    const botoes = trilhas.flatMap((t) => t.aulas).flatMap((a) => a.html.match(/data-executar="/g) ?? []);
    expect(exemplos).toHaveLength(botoes.length);
    expect(new Set(exemplos.map((e) => e.id)).size).toBe(exemplos.length);
    expect(new Set(exemplos.map((e) => e.nome)).size).toBe(exemplos.length);
  });
});
