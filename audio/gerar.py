# /// script
# requires-python = ">=3.10,<3.14"
# dependencies = ["kokoro-onnx==0.7.0", "onnxruntime==1.32.0", "numpy"]
# ///
"""Grava as aulas em public/audio com o Kokoro, uma voz aberta que roda nesta máquina.

Só refaz o que mudou, e pode ser interrompido: cada aula pronta já fica no índice.
"""
import argparse, hashlib, json, os, re, subprocess, time, urllib.request
from multiprocessing import get_context
from pathlib import Path

DESTINO = Path(__file__).resolve().parent.parent / "public" / "audio"
MODELOS = Path.home() / ".cache" / "mapa-de-estudos"
ORIGEM = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
ARQUIVOS = {
    "kokoro-v1.0.onnx": "7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5",
    "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}
TAXA = 24000
VOZ_INGLES = "af_heart"  # os trechos em inglês da trilha de idiomas
kokoro = None


def baixar():
    MODELOS.mkdir(parents=True, exist_ok=True)
    for nome, soma in ARQUIVOS.items():
        destino = MODELOS / nome
        if destino.exists():
            continue
        print(f"baixando {nome}")
        parcial = destino.with_suffix(".parcial")
        urllib.request.urlretrieve(ORIGEM + nome, parcial)
        if hashlib.sha256(parcial.read_bytes()).hexdigest() != soma:
            raise SystemExit(f"{nome}: o arquivo baixado não é o esperado")
        parcial.rename(destino)


def preparar(linhas):
    global kokoro
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    opcoes = ort.SessionOptions()
    opcoes.intra_op_num_threads = linhas
    sessao = ort.InferenceSession(str(MODELOS / "kokoro-v1.0.onnx"), opcoes, providers=["CPUExecutionProvider"])
    kokoro = Kokoro.from_session(sessao, str(MODELOS / "voices-v1.0.bin"))


def pedacos(texto, limite=280):
    """Agrupa frases inteiras: o modelo perde a entonação em trechos longos demais ou cortados no meio."""
    grupo = ""
    for frase in re.split(r"(?<=[.!?;:]) +", texto):
        if grupo and len(grupo) + len(frase) > limite:
            yield grupo
            grupo = frase
        else:
            grupo = f"{grupo} {frase}".strip()
    if grupo:
        yield grupo


def gravar(tarefa):
    import numpy as np
    aula, voz, versao = tarefa
    partes, capitulos, amostras = [], [], 0
    for trecho in aula["trechos"]:
        silencio = np.zeros(int(trecho["pausa"] * TAXA), dtype=np.float32)
        partes.append(silencio)
        amostras += len(silencio)
        if "secao" in trecho:
            capitulos.append({"secao": trecho["secao"], "inicio": round(amostras / TAXA, 2)})
        for i, pedaco in enumerate(pedacos(trecho["texto"])):
            ingles = trecho.get("idioma") == "en"
            som, taxa = kokoro.create(pedaco, voice=VOZ_INGLES if ingles else voz, speed=0.95 if ingles else 1.0, lang="en-us" if ingles else "pt-br")
            assert taxa == TAXA
            if i:
                partes.append(np.zeros(int(0.25 * TAXA), dtype=np.float32))
                amostras += len(partes[-1])
            partes.append(som.astype(np.float32))
            amostras += len(som)
    final, parcial = DESTINO / f"{aula['id']}.m4a", DESTINO / f"{aula['id']}.parcial.m4a"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(TAXA), "-ac", "1", "-i", "-",
                    "-af", "volume=3dB,alimiter=limit=0.9", "-c:a", "aac", "-b:a", "48k", "-movflags", "+faststart", str(parcial)],
                   input=np.concatenate(partes).tobytes(), check=True)
    parcial.replace(final)
    return aula["id"], {"versao": versao, "duracao": round(amostras / TAXA, 1), "capitulos": capitulos}


def main():
    p = argparse.ArgumentParser()
    p.add_argument("roteiros", type=Path)
    p.add_argument("--voz", default="pf_dora", choices=["pf_dora", "pm_alex", "pm_santa"])
    p.add_argument("--so", nargs="*", help="ids das aulas")
    p.add_argument("--processos", type=int, default=max(1, min(4, (os.cpu_count() or 4) // 4)))
    a = p.parse_args()
    baixar()
    DESTINO.mkdir(parents=True, exist_ok=True)
    indice_em = DESTINO / "indice.json"
    indice = json.loads(indice_em.read_text()) if indice_em.exists() else {}
    tarefas = []
    for aula in json.loads(a.roteiros.read_text()):
        versao = hashlib.sha256(json.dumps([a.voz, aula["trechos"]], sort_keys=True).encode()).hexdigest()[:12]
        pronta = indice.get(aula["id"], {}).get("versao") == versao and (DESTINO / f"{aula['id']}.m4a").exists()
        if not pronta and (not a.so or aula["id"] in a.so):
            tarefas.append((aula, a.voz, versao))
    print(f"{len(tarefas)} aulas para gravar", flush=True)
    if not tarefas:
        return
    inicio, segundos = time.time(), 0
    with get_context("spawn").Pool(min(a.processos, len(tarefas)), preparar, (3,)) as grupo:
        for n, (id_, dados) in enumerate(grupo.imap_unordered(gravar, tarefas), 1):
            indice[id_] = dados
            parcial = indice_em.with_suffix(".parcial")
            parcial.write_text(json.dumps(indice))
            parcial.replace(indice_em)
            segundos += dados["duracao"]
            print(f"{n}/{len(tarefas)} {id_}: {dados['duracao'] / 60:.1f} min ({segundos / (time.time() - inicio):.0f}x o tempo real)", flush=True)


if __name__ == "__main__":
    main()
