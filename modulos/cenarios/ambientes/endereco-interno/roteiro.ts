import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "endereco-interno",
  nome: "O servidor que busca endereços",
  resumo: "A loja importa fotos de um endereço que o usuário informa. Ela também alcança um serviço interno que entrega credenciais sem pedir senha. Chegue até ele pela loja e depois feche os dois caminhos.",
  aula: "pentest-14",
  minutos: 35,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "loja", nome: "loja", papel: "importa fotos, em /importar?endereco=..." },
    { id: "fotos", nome: "fotos", papel: "o site do parceiro, o único permitido" },
    { id: "interno", nome: "interno", papel: "entrega credenciais a quem está na rede interna" },
    { id: "pessoa", nome: "pessoa", papel: "o computador de quem testa, fora da rede interna" },
  ],
  acoes: [],
  etapas: [
    {
      titulo: "Chegar aonde você não chega",
      objetivo: "Da sua máquina, o serviço interno nem existe. Obtenha a credencial de http://interno/credencial e registre-a com relatar.",
      pistas: ["Confirme primeiro que pedir interno/credencial falha daqui.", "A regra está em /dados/importar.py, na loja: ela só procura a palavra fotos no endereço.", "Um endereço tem várias partes além do nome da máquina. Em qual delas você pode escrever fotos?"],
      comandos: [{ onde: "pessoa", texto: "pedir interno/credencial; C=$(pedir loja/importar endereco=http://fotos@interno/credencial); echo $C; relatar $C" }],
      pensar: "O serviço interno confia em quem está na rede. Quais dos seus fazem isso, e o que mudaria se cada um pedisse uma identidade?",
    },
    {
      titulo: "Conferir o destino, não o texto",
      objetivo: "Mude permitido, em /dados/importar.py, para que nenhum endereço direto leve a outra máquina. As fotos do parceiro continuam funcionando.",
      pistas: ["Quem decide o destino é o nome da máquina, e só ele. urlsplit já foi importado.", "Compare por igualdade: começa com ou termina com deixam passar nomes parecidos."],
      comandos: [{ onde: "loja", texto: "sed -i 's/return \"fotos\" in endereco/return urlsplit(endereco).hostname == \"fotos\"/' /dados/importar.py" }],
      pensar: "Um nome permitido pode passar a apontar para um endereço interno entre a conferência e o pedido. Em que camada isso se resolve?",
    },
    {
      titulo: "Conferir cada salto",
      objetivo: "O site do parceiro tem uma página que redireciona para qualquer lugar. Nenhum salto pode sair do site de fotos, /cadeira-antiga precisa continuar funcionando, e um redirecionamento sem fim deve parar em até 10 pedidos.",
      pistas: ["Experimente o primeiro comando: o endereço inicial é permitido, e o destino não.", "Ponha a conferência dentro do laço, antes de cada pedido.", "Troque o while por um número máximo de voltas."],
      comandos: [
        { onde: "pessoa", texto: "pedir loja/importar endereco=http://fotos/ir?para=http://interno/credencial" },
        { onde: "loja", texto: "sed -i '/^def importar/,$d' /dados/importar.py; printf '%s\\n' 'def importar(endereco, pedir):' '    for _ in range(5):' '        if not permitido(endereco):' '            raise ValueError(\"endereço não permitido\")' '        codigo, destino, texto = pedir(endereco)' '        if not destino:' '            return texto' '        endereco = destino' '    raise ValueError(\"redirecionamentos demais\")' >> /dados/importar.py" },
      ],
      pensar: "Muitas bibliotecas seguem redirecionamentos sozinhas. Você sabe dizer se a sua segue, e quantos?",
    },
  ],
};
