"""A busca do assistente: 5 perguntas por segundo, cada uma respondida com os 5 documentos mais próximos.
Os índices ficam em /dados/indices, e /dados/em_uso.json diz qual índice e qual modelo estão no ar."""
import os, random, time

from comum import Codigo, anotar, gravar, ler, linhas, pegar
from vetores import acerto, documentos, pergunta, procurar, vetor

docs = documentos()


def criar():
    os.makedirs("/dados/indices", exist_ok=True)
    r, queda = random.Random(), random.randint(8, 16)
    gravar("/dados/indices/principal.json", {"modelo": "v1", "vetores": {i: vetor(t, "v1") for i, t in docs.items()}})
    gravar("/dados/em_uso.json", {"modelo": "v2", "indice": "principal"})
    gravar("/dados/queda", str(queda))
    with open("/dados/registro.csv", "w") as f:
        f.write("dia,pergunta,status,latencia_ms,posicao_do_clique\n")
        for dia in range(1, 22):
            for _ in range(r.randint(380, 620)):
                achou = r.random() < (0.9 if dia < queda else 0.07)
                f.write(f"{dia},{pergunta(docs[r.randint(1, 300)])},{500 if r.random() < 0.002 else 200},{r.randint(18, 42)},{min(5, 1 + int(r.expovariate(1.2))) if achou else 0}\n")
    outras = ["novo texto na tela inicial", "cache de respostas ampliado para 1 hora", "30 documentos revisados pela equipe", "biblioteca de registros atualizada", "limite por usuário dobrado"]
    dias = r.sample([d for d in range(2, 21) if d != queda], 5)
    with open("/dados/mudancas.txt", "w") as f:
        f.writelines(f"dia {d}: {t}\n" for d, t in sorted([(queda, "modelo de vetores das perguntas atualizado para o v2, mais barato"), *zip(dias, outras)]))
    gravar("/dados/pronta", "sim")


if not os.path.exists("/dados/pronta"):
    criar()
porta = Codigo("/dados/porta.py", "/cenario/porta.py", "pode_publicar")
porta["pode_publicar"]
indice, lido, tarefa, proxima = {}, None, None, 0.0
print("Busca no ar: 5 perguntas por segundo.")
while True:
    uso = ler("/dados/em_uso.json")
    arquivo = f"/dados/indices/{uso['indice']}.json"
    if (arquivo, os.stat(arquivo).st_mtime_ns) != lido:
        indice, lido = ler(arquivo)["vetores"], (arquivo, os.stat(arquivo).st_mtime_ns)
    inicio = time.perf_counter()
    certo = random.randint(1, 300)
    achou = certo in [d for d, _ in procurar(pergunta(docs[certo]), uso["modelo"], indice)]
    anotar("/dados/aovivo", achou=achou, status=200, latencia_ms=round((time.perf_counter() - inicio) * 1000))
    if novo := pegar("/dados/reindexar"):
        nome, modelo = novo.split()
        tarefa = nome, modelo, list(docs.items()), {}
        print(f"Criando o índice {nome} com o modelo {modelo}.")
    if tarefa:  # aos poucos, sem parar a busca
        nome, modelo, faltam, prontos = tarefa
        for i, t in faltam[:15]:
            prontos[i] = vetor(t, modelo)
        del faltam[:15]
        if not faltam:
            gravar(f"/dados/indices/{nome}.json", {"modelo": modelo, "vetores": prontos})
            print(f"Índice {nome} pronto: {len(prontos)} documentos com o modelo {modelo}.")
            tarefa = None
    if versao := pegar("/dados/publicar"):
        candidato = {i: vetor(t, versao) for i, t in docs.items()}
        medidas = lambda m, i: {"acerto": acerto(m, i, docs), "erros": 0, "latencia_ms": 30 if m != "v3" else 12}
        atual, nova = medidas(uso["modelo"], indice), medidas(versao, candidato)
        try:
            foi = bool(porta["pode_publicar"](atual, nova))
        except Exception as e:
            print(f"pode_publicar falhou, e nada foi publicado: {e!r}")
            foi = None
        anotar("/dados/publicacoes", versao=versao, foi=foi, atual=atual, nova=nova)
        print(f"Modelo {versao}: {'PUBLICADO' if foi else 'recusado'}. No ar: {atual}. Candidato: {nova}.")
        if foi:
            gravar(f"/dados/indices/{versao}.json", {"modelo": versao, "vetores": candidato})
            gravar("/dados/em_uso.json", {"modelo": versao, "indice": versao})
    time.sleep(0.2)
