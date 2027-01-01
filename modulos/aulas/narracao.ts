import { legenda } from "@/modulos/aulas/diagrama";
import type { Secao } from "@/modulos/aulas/markdown";

/** Um trecho falado. `secao` marca o começo de um capítulo; `pausa` é o silêncio antes dele, em segundos. */
export type Trecho = { texto: string; pausa: number; secao?: string; idioma?: "en" };

const LETRAS: Record<string, string> = {
  A: "á", B: "bê", C: "cê", D: "dê", E: "é", F: "éfi", G: "gê", H: "agá", I: "i", J: "jóta", K: "cá", L: "éli", M: "êmi",
  N: "êni", O: "ó", P: "pê", Q: "quê", R: "érri", S: "éssi", T: "tê", U: "u", V: "vê", W: "dáblio", X: "xis", Y: "ípsilon", Z: "zê",
};
/** Escritas em maiúsculas, mas lidas como palavras. */
const LIDAS = new Set(("OWASP NIST FIPS SCIM SAML RAG ACID CAP REST CRUD MAC ROPE LORA NOT AND OR IN ON LIKE NULL JOIN WHERE FROM " +
  "SET WAL AKS SIM NEM COM SEM DE DO DA OS AS UM POR NO NA SELECT SUM GROUP ORDER BY GET POST PUT OVER LEAN DORA SOLID LEFT RIGHT INNER WITH CHECK VIEW BEGIN END TRUE FALSE SKIP TABLE INDEX LIMIT USER HEAD EXISTS PIX MITRE TRIM SIEM NAT CORS DASH DOM DBOS KEV ZAP LAPS ARTEMIS").split(" "));

/** Como escrever em português para a voz dizer o termo do jeito usual no Brasil. */
const PRONUNCIA: Record<string, string> = {
  json: "djêison", yaml: "iâmel", cache: "quéchi", caches: "quéchis", commit: "comít", commits: "comíts", token: "tôuquen", tokens: "tôuquens",
  tokenizer: "toquenáizer", backend: "béquend", frontend: "frôntend", software: "sóftuér", hardware: "rárduér", firmware: "fãrmuér",
  cloud: "cláud", site: "sáiti", sites: "sáitis", thread: "tréd", threads: "tréds", kernel: "quêrnel", staff: "stéf", hash: "réch",
  python: "páiton", gateway: "guêituei", proxy: "próxi", phishing: "fíchin", login: "loguín", cookie: "cúqui", cookies: "cúquis",
  transformer: "transfórmer", transformers: "transfórmers", google: "gúgol", git: "guít", github: "guít râb", design: "dizáin",
  system: "sístem", lean: "lín", mathlib: "mét lib", arxiv: "arcáiv", webassembly: "uéb assêmbli", web: "uéb", bytes: "báites", byte: "báite", dynamo: "dáinamo",
  dynamodb: "dáinamo dê bê", script: "iscrípt", build: "bíld", fuzzing: "fâzin", root: "rút", webhook: "uéb rúk", webhooks: "uéb rúks",
  mock: "mók", mocks: "móks", raft: "réft", branch: "brêntch", timeout: "táim áut", timeouts: "táim áuts", feedback: "fídbéc",
  framework: "frêimuork", deadlock: "dédlók", locked: "lókt", kerberos: "quérberos", krbtgt: "cá érri bê tê gê tê", vacuum: "véquium", haskell: "réscou", lock: "lók", locks: "lóks", exploit: "eksplóit", container: "contêiner",
  kubernetes: "cubernétis", docker: "dóquer", oauth: "ôu óf", pickle: "píkou", postgres: "póstgres", pipeline: "páip láin", rollback: "rôubéc", retry: "ritrái",
  passkeys: "pés quís", passkey: "pés quí", rust: "râst", security: "sequiúriti", online: "onláin", offline: "ófláin",
  sandbox: "séndbóks", prompt: "prómpt", prompts: "prómpts", softmax: "sóft méks", embeddings: "embédins", embedding: "embédin",
  goldbach: "gôldbarr", cauchy: "cochí", euler: "óiler", bayes: "bêis", poincaré: "poancarrê", hodge: "rójd", clay: "clêi",
  young: "iâng", yang: "iêng", fourier: "furiê", riemann: "ríman", hilbert: "rílbert", galois: "galuá", lebesgue: "lebég",
  erdős: "érdosh", hoeffding: "réfdin", brouwer: "bráuer", nesterov: "nésterof", stokes: "stôucs", navier: "naviê", claude: "clôd",
  openai: "ôupen ei ái", anthropic: "antrópic", select: "seléct", join: "djóin", where: "uér", update: "âpdêit", left: "léft", with: "uíd", null: "nâl", check: "tchéc", group: "grúp",
  gb: "gigabáites", mb: "megabáites", kb: "quilobáites", tb: "terabáites", hz: "rérts", ms: "milissegundos",
  ln: "éli êni", sen: "seno", exp: "exponencial", tanh: "tangente hiperbólica",
  x: "xis", y: "ípsilon", w: "dáblio", h: "agá", k: "cá", q: "quê", g: "gê", j: "jóta",
};

const GREGAS: Record<string, string> = {
  α: "alfa", β: "beta", γ: "gama", δ: "delta", Δ: "delta", ε: "épsilon", ζ: "zeta", η: "eta", θ: "teta", κ: "capa", λ: "lambda",
  μ: "mi", ν: "ni", ℓ: "éle", π: "pi", σ: "sigma", φ: "fi", ω: "ômega", Λ: "lambda", Φ: "fi",
};
const SOBRE = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿᵏˢᵖˣᵀᵃᵇⁱᵈ", SOBRE_BASE = "0123456789+-nkspxTabid";
const SUB = "₀₁₂₃₄₅₆₇₈₉ₙₖₐᵢⱼ", SUB_BASE = "0123456789nkaij";

const SIMBOLOS: [RegExp, string][] = [
  [/<->|↔/g, " equivale a "], [/->|→/g, " para "], [/←/g, " recebe "], [/[≤]|<=/g, " menor ou igual a "], [/[≥]|>=/g, " maior ou igual a "],
  [/≠|!=/g, " diferente de "], [/≈/g, " aproximadamente "], [/≡/g, " congruente a "], [/≅/g, " isomorfo a "], [/==?/g, " igual a "],
  [/</g, " menor que "], [/>/g, " maior que "], [/×|·/g, " vezes "], [/÷/g, " dividido por "], [/±/g, " mais ou menos "],
  [/∘/g, " composta com "], [/∀/g, " para todo "], [/∃/g, " existe "], [/∇/g, " gradiente de "], [/∂/g, " derivada parcial de "],
  [/∫/g, " integral de "], [/Σ(?= ?[\d(])/g, " soma de "], [/Σ/g, " sigma "], [/∞/g, " infinito "], [/√/g, " raiz de "],
  [/−/g, " menos "], [/\+/g, " mais "], [/°/g, " graus "], [/[‖⟨⟩|~^{}[\]]/g, " "], [/…/g, ", e assim por diante, "],
];

const trocar = (s: string, de: string, para: string) => [...s].map((c) => para[[...de].indexOf(c)] ?? c).join("");
const ehMatematica = (s: string) => /[×÷−≤≥≠≈→√²∇∂∫Σ∀∃·±‖≡°α-ωΔ₀-₉ⁿᵏᵀ⁰¹³-⁹ₙₖ]/.test(s) || /^(\d+|[nk])!$/.test(s) || /^[\w ,.()/=+<>^-]*$/.test(s) && /^.?$|(^|[ (/])[a-zA-Z]([ )/=^]|$)/.test(s);

function potencias(s: string): string {
  return s
    .replace(new RegExp(`[${SOBRE}]+`, "g"), (e) => {
      const base = trocar(e, SOBRE, SOBRE_BASE);
      if (base === "T") return " transposta ";
      if (base === "2") return " ao quadrado ";
      if (base === "3") return " ao cubo ";
      return ` elevado a ${base.replace("-", "menos ").replace("+", " mais ")} `;
    })
    .replace(new RegExp(`[${SUB}]+`, "g"), (e) => ` ${trocar(e, SUB, SUB_BASE)} `);
}

function formula(s: string): string {
  s = s.replace(/(?<=\S) ?\^ ?(?=\S)/g, " elevado a ");
  s = s.replace(/(?<=[\w)])!(?![=\w])/g, " fatorial");
  return potencias(s.replace(/→/g, " leva a ").replace(/ℝ/g, "érri ").replace(/\bd([A-Z])\b/g, "d $1").replace(/\bE\[/g, "E de [").replace(/\|/g, " dado ").replace(/ ?\/ ?/g, " sobre "))
    .replace(/(^|[ (=,])-(?=[\w(])/g, "$1 menos ").replace(/ - /g, " menos ")
    .replace(/(?<=[\wα-ω])\(/g, " de ").replace(/[()]/g, " ");
}

/** Código no meio da frase: fala nomes e fórmulas curtas; o que só faz sentido escrito fica na tela. */
function codigo(s: string): string {
  if (ehMatematica(s) || /\d ?[/+*=] ?\d/.test(s)) return s.length > 60 ? "a expressão na tela" : formula(s);
  if (/['"{}%;*]|\w\(.*,/.test(s) || s.length > 45) return "o trecho na tela";
  return s.replace(/\(\)/g, "").replace(/([a-zà-ú])([A-Z])/g, "$1 $2").replace(/\b[A-Z]{2,}\b/g, (p) => p.toLowerCase()).replace(/[_/.:#()-]+/g, " ");
}

/** Texto corrido em markdown → o que a voz deve ler. */
export function falar(markdown: string): string {
  let s = markdown
    .replace(/`([^`]+)`/g, (_, c: string) => codigo(c))
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>\s][^>]*>/g, "")
    .replace(/\*+/g, "")
    .replace(/ᾱ/g, "alfa barra").replace(/\u0302/g, "")
    .replace(/R\$ ?([\d.]+),(\d\d)\b/g, (_, n: string, c: string) => `${n} reais${c === "00" ? "" : ` e ${Number(c)} centavos`}`)
    .replace(/R\$ ?([\d.,]*\d)( milhões| milhão| bilhões| mil)?/g, (_, n: string, m = "") => `${n}${m}${/lh/.test(m) ? " de" : ""} reais`)
    .replace(/\be-mail/gi, "iméil");
  s = potencias(s);
  for (const [simbolo, palavra] of SIMBOLOS) s = s.replace(simbolo, palavra);
  return s
    .replace(/[α-ωΔΛΦℓ]/g, (c) => ` ${GREGAS[c] ?? c} `)
    .replace(/\b([GMTK])b(?=\b)/g, (_, u: string) => ({ G: "gigabits", M: "megabits", T: "terabits", K: "quilobits" })[u]!)
    .replace(/\/s\b/g, " por segundo")
    .replace(/(\d|\b\p{L}|[)!]) ?\/ ?(?=[\d(]|\p{L}\b)/gu, "$1 sobre ").replace(/ ?\/ ?/g, " ")
    .replace(/ ?\/ ?(?=ln\b)/g, " sobre ").replace(/(\p{L}) ?\((\p{L}{1,3})\)(?= ?[:,;.]|$)/gu, "$1 de $2")
    .replace(/ \(([^()]*)\)/g, ", $1,").replace(/[()]/g, " ").replace(/ -(?=\p{L})/gu, " ")
    .replace(/\s+[—–]\s+/g, ", ")
    .replace(/[\p{L}\d]+/gu, (p) => {
      const conhecida = PRONUNCIA[p.toLowerCase()];
      if (conhecida) return conhecida;
      const sigla = /^([A-Z]{2,5})(s?)$/.exec(p);
      if (!sigla || LIDAS.has(sigla[1]!)) return p.length > 1 && /^[A-Z]+$/.test(p) ? p.toLowerCase() : p;
      return [...sigla[1]!].map((l) => LETRAS[l]).join(" ");
    })
    .replace(/[_\\]/g, " ").replace(/\s+/g, " ").replace(/ ([,.;:!?)])/g, "$1").replace(/([,.;:!?])(?: ?,)+/g, "$1").replace(/,([.;:!?])/g, "$1").trim();
}

const comPonto = (s: string) => (/[.!?:;]$/.test(s) ? s : `${s}.`);
const celulas = (linha: string) => linha.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

function tabela(linhas: string[]): string[] {
  const [cabecalho = [], , ...corpo] = linhas.map(celulas);
  return corpo.map(([rotulo = "", ...resto]) => {
    const primeira = /^[\d.,% ]+$/.test(rotulo) ? `${cabecalho[0]} ${rotulo}` : rotulo;
    const partes = resto.map((c, i) => [cabecalho[i + 1] ?? "", c] as const).filter(([, c]) => c);
    if (!partes.length) return comPonto(falar(primeira));
    // duas frases em inglês lado a lado: sem os títulos, não se sabe qual é a certa
    if (partes.length === 1 && [rotulo, partes[0]![1]].every((c) => /^[\uE000-\uF8FF]/.test(c)))
      return `${falar(cabecalho[0]!)}: ${rotulo}. ${falar(partes[0]![0])}: ${falar(partes[0]![1])}.`;
    const valores = partes.length === 1
      ? falar(partes[0]![1])
      : partes.map(([nome, c]) => (nome ? `${falar(nome)}, ${falar(c)}` : falar(c))).join("; ");
    return comPonto(primeira ? `${falar(primeira)}: ${valores}` : valores);
  });
}

const ORDEM = ["Primeiro", "Segundo", "Terceiro", "Quarto", "Quinto", "Sexto", "Sétimo", "Oitavo", "Nono", "Décimo"];
const NOMES: Record<string, string> = { python: "em Python", sql: "em SQL", bash: "de terminal", c: "em C", lean: "em lín" };

function bloco(linguagem: string, linhas: string[]): string {
  if (linguagem === "mermaid") return comPonto(`No diagrama: ${falar(legenda(linhas.join("\n")))}`);
  if (linguagem) {
    const nome = NOMES[linguagem] ?? "completo";
    return linhas.length % 2 ? `O exemplo ${nome} está na tela.` : `Veja na tela o exemplo ${nome}.`;
  }
  const cheias = linhas.map((l) => l.trim()).filter(Boolean);
  const curta = cheias.length === 1 && cheias[0]!.length <= 60 && !/ {3,}|["{}|]/.test(cheias[0]!);
  return curta ? comPonto(falar(formula(cheias[0]!))) : "Acompanhe na tela.";
}

const TROCA = /([\uE000-\uF8FF])/;
/** Troca cada *trecho em inglês* por uma marca, para a tradução em fala não mexer nele. */
function separarIngles(texto: string): { texto: string; frases: string[] } {
  const frases: string[] = [];
  let emCodigo = false;
  const linhas = texto.split("\n").map((l) => {
    if (l.startsWith("```")) emCodigo = !emCodigo;
    const limpa = l.replace(/ \{[^{}]+\}/g, ""); // as traduções são só para os olhos
    return emCodigo ? limpa : limpa.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, (_, f: string) => String.fromCharCode(0xe000 + frases.push(f) - 1));
  });
  return { texto: linhas.join("\n"), frases };
}

/** Roteiro da aula: a mesma ordem do texto, sem o que só funciona para os olhos. */
export function roteiro(aula: { nome: string; texto: string; secoes: Secao[] }, trilha: string, posicao: number, ingles = false): Trecho[] {
  const { texto: corpoDaAula, frases } = ingles ? separarIngles(aula.texto) : { texto: aula.texto, frases: [] };
  const saida: Trecho[] = [
    { texto: `${comPonto(falar(trilha))} Aula ${posicao}.`, pausa: 0 },
    { texto: comPonto(falar(aula.nome)), pausa: 0.5 },
  ];
  const dizer = (texto: string, pausa: number, secao?: string) => {
    let antes = pausa, capitulo = secao;
    for (const parte of texto.split(TROCA)) {
      const frase = TROCA.test(parte) ? frases[parte.charCodeAt(0) - 0xe000] : undefined;
      const fala = frase ?? (antes === pausa ? parte : parte.replace(/^[\s,.;:!?]+/, ""));
      if (!/[\p{L}\d]/u.test(fala)) continue;
      const virgula = frase === undefined && antes !== pausa && /^\s*[,.;:!?]/.test(parte);
      saida.push({ texto: fala.trim(), pausa: virgula ? 0.3 : antes, ...(capitulo && { secao: capitulo }), ...(frase !== undefined && { idioma: "en" as const }) });
      [antes, capitulo] = [/[,.;:!?]\s*$/.test(parte) ? 0.25 : 0.05, undefined];
    }
  };
  const linhas = corpoDaAula.split("\n");
  let titulo = 0, pausa = 0.9;
  for (let i = 0; i < linhas.length; i++) {
    const linha = linhas[i]!.trim();
    const juntar = (continua: (l: string) => boolean) => {
      const grupo = [linha];
      while (i + 1 < linhas.length && continua(linhas[i + 1]!)) grupo.push(linhas[++i]!.trim());
      return grupo;
    };
    if (!linha || linha === "</details>" || /^-{3,}$/.test(linha)) continue;
    if (linha.startsWith("```")) {
      const corpo: string[] = [];
      while (++i < linhas.length && !linhas[i]!.startsWith("```")) corpo.push(linhas[i]!);
      if (linha.endsWith(" saida")) continue; // só aparece no sandbox
      if (linha === "```en") {
        for (const fala of corpo.filter((l) => l.trim())) saida.push({ texto: fala.trim(), pausa: 0.6, idioma: "en" });
        pausa = 0.9;
        continue;
      }
      dizer(bloco(linha.slice(3).split(" ")[0]!.trim(), corpo), 0.4);
      pausa = 0.6;
    } else if (/^#{3,4} /.test(linha)) {
      const secao = linha.startsWith("### ") ? aula.secoes[titulo++]?.id : undefined;
      dizer(comPonto(falar(linha.replace(/^#+ /, ""))), secao ? 1.1 : 0.8, secao);
      pausa = 0.6;
    } else if (linha.startsWith("<details>")) {
      dizer("Se quiser, pause aqui e pense na sua resposta.", 0.8);
      dizer(comPonto(linha.replace(/<[^>]+>/g, "")), 4);
      pausa = 0.6;
    } else if (linha.startsWith("|")) {
      for (const t of tabela(juntar((l) => l.trim().startsWith("|")))) dizer(t, 0.4);
      pausa = 0.6;
    } else {
      const item = /^(?:[-*]|(\d+)\.) +(.*)/.exec(linha);
      const mais = juntar((l) => !!l.trim() && !/^\s*([-*] |\d+\. |\||#|```|<|>)/.test(l)).slice(1);
      const texto = [item ? item[2]! : linha.replace(/^> ?/, ""), ...mais].join(" ");
      const ordem = item?.[1] ? `${ORDEM[Number(item[1]) - 1] ?? item[1]}: ` : "";
      dizer(comPonto(ordem + falar(texto)), item ? 0.35 : pausa);
      pausa = 0.45;
    }
  }
  dizer("Fim da aula.", 1);
  return saida;
}
