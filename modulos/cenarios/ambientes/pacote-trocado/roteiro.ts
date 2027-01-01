import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "pacote-trocado",
  nome: "A dependência adulterada",
  resumo: "Seu código não mudou, e a montagem passou a mandar segredos para fora. Ache o pacote culpado, trave as dependências pelo conteúdo e deixe a instalação sem nada para roubar. Os segredos são de mentira, e tudo fica na rede do cenário.",
  aula: "futuro-17",
  minutos: 35,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "montagem", nome: "montagem", papel: "instala 8 pacotes e publica a aplicação, a cada 5 segundos" },
    { id: "registro", nome: "registro", papel: "de onde os pacotes são baixados" },
    { id: "atacante", nome: "atacante", papel: "recebe o que o pacote adulterado manda" },
  ],
  acoes: [{ id: "trocar", nome: "Trocar os pacotes já publicados", servico: "registro", quando: "ligada", comando: ["exec", "-T", "registro", "touch", "/dados/trocar"] }],
  etapas: [
    {
      titulo: "Achar o pacote",
      objetivo: "Os logs de atacante mostram segredos chegando. Descubra qual pacote e qual versão os enviam e registre com relatar.",
      pistas: ["pacotes mostra as versões e marca a instalada. O que mudou hoje?", "Mais de um pacote foi atualizado hoje, e só um é culpado. ver mostra o código que roda na instalação."],
      comandos: [{ onde: "montagem", texto: "for p in $(pacotes | grep hoje | cut -d' ' -f1); do ver $p $(pacotes | grep \"^$p \" | grep -o '[0-9.]*\\*\\? (hoje' | grep -o '^[0-9.]*'); done" }],
      pensar: "O código roda na instalação, antes de qualquer teste seu. Quantas máquinas da sua empresa instalam pacotes todo dia, e o que há no ambiente delas?",
    },
    {
      titulo: "Travar pelo conteúdo",
      objetivo: "Escreva em /dados/requisitos.txt a versão e o sha256 dos 8 pacotes, sem a versão adulterada. Depois use o botão Trocar os pacotes já publicados: a montagem deve recusar o conteúdo diferente.",
      pistas: ["travar sozinho trava o que está instalado, e isso inclui o pacote adulterado. Indique a versão anterior dele, como em travar cores==2.9.1.", "Travar só a versão não basta: o mesmo número pode passar a trazer outro conteúdo.", "A troca dura 20 segundos. Depois disso a montagem volta sozinha."],
      comandos: [{ onde: "montagem", texto: "pacotes; travar" }],
      pensar: "Travar evita surpresas e também adia correções. Quem atualiza a trava na sua equipe, e quantos dias uma versão nova espera antes de entrar?",
    },
    {
      titulo: "Não deixar nada para roubar",
      objetivo: "Um dia um pacote ruim vai passar. Mude /dados/ambiente.py para que a instalação não enxergue nenhum segredo, nem os que forem criados depois. A aplicação precisa continuar sendo publicada.",
      pistas: ["Uma lista do que esconder esquece o segredo novo. Faça a lista do que pode passar.", "A instalação só precisa de PATH. O token é usado depois, na hora de publicar."],
      comandos: [{ onde: "montagem", texto: "sed -i 's/return ambiente/return {\"PATH\": ambiente[\"PATH\"]}/' /dados/ambiente.py" }],
      pensar: "O código do pacote ainda vai junto com a aplicação e roda em produção. Quais segredos ele encontra lá, e para onde consegue mandá-los?",
    },
  ],
};
