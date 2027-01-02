"""Enregistre l'écoute de l'entraînement TOEIC avec Kokoro-82M (licence Apache 2.0), sur le processeur.

    pip install kokoro-onnx soundfile        (et ffmpeg)
    python3 tools/toeic/voix.py --modele DOSSIER [--refaire ID ...]

DOSSIER contient model.onnx et les voix .bin de huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX.
Écrit public/audio/toeic/<id>.mp3 pour les parties 1 à 4 de questions.json. On peut interrompre et relancer.
"""
import argparse, json, re, subprocess, tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
SORTIE = RACINE / 'public/audio/toeic'
# Femme et homme, américains puis britanniques : le test mélange les accents
PAIRES = [('af_heart', 'am_michael'), ('bf_emma', 'bm_george'), ('af_bella', 'am_fenrir')]
TAUX = 24000


def preparer(dossier):
    global kokoro, np
    import numpy as np, onnxruntime as ort
    from kokoro_onnx import Kokoro
    o = ort.SessionOptions(); o.intra_op_num_threads = 1
    voix = {f.stem: np.fromfile(f, dtype=np.float32).reshape(-1, 1, 256) for f in Path(dossier).glob('*.bin')}
    with tempfile.NamedTemporaryFile(suffix='.npz') as t:
        np.savez(t.name, **voix)
        kokoro = Kokoro.from_session(ort.InferenceSession(f'{dossier}/model.onnx', o, providers=['CPUExecutionProvider']), t.name)
    lancer = kokoro.sess.run   # kokoro-onnx 0.5.0 envoie la vitesse en entier, ce modèle la veut en décimal
    kokoro.sess.run = lambda sorties, e: lancer(sorties, {k: v.astype(np.float32) if k == 'speed' else v for k, v in e.items()})


def repliques(s, n):
    """(voix, texte, silence après en secondes)"""
    f, h = PAIRES[n % len(PAIRES)]
    q = s['questions'][0]
    choix = lambda v: [(v, f'{"ABCD"[i]}. {c}', .7) for i, c in enumerate(q['choix'])]
    if s['partie'] == 1: return choix(f if n % 2 else h)
    if s['partie'] == 2:
        a, b = (f, h) if n % 2 else (h, f)
        return [(a, q['texte'], 1)] + choix(b)
    if s['partie'] == 3: return [({'W': f, 'M': h}[l[0]], l[3:], .45) for l in s['texte'].split('\n')]
    v = f if n % 2 else h
    return [(v, p, .35) for p in re.split(r'(?<=[a-z]{2}[.!?]) (?=[A-Z])', s['texte'])]


def enregistrer(a):
    s, n = a
    sons = []
    for v, t, pause in repliques(s, n):
        son, taux = kokoro.create(t, voice=v, speed=1.0, lang='en-gb' if v[0] == 'b' else 'en-us')
        assert taux == TAUX
        sons += [son.reshape(-1), np.zeros(int(pause * TAUX), dtype=np.float32)]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(TAUX), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-18:TP=-2', '-ar', str(TAUX), '-b:a', '40k', str(SORTIE / f"{s['id']}.mp3")], input=np.concatenate(sons).astype(np.float32).tobytes(), check=True)
    return s['id'], sum(len(x) for x in sons) / TAUX


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--modele', required=True)
    a.add_argument('--refaire', nargs='*', default=[])
    a = a.parse_args()
    SORTIE.mkdir(parents=True, exist_ok=True)
    series = [s for s in json.loads((RACINE / 'src/lib/outils-perso/toeic/questions.json').read_text('utf-8')) if s['partie'] <= 4]
    faire = [(s, n) for n, s in enumerate(series) if s['id'] in a.refaire or not (SORTIE / f"{s['id']}.mp3").exists()]
    with ProcessPoolExecutor(4, initializer=preparer, initargs=(a.modele,)) as p:
        for i, (id, d) in enumerate(p.map(enregistrer, faire), 1): print(f'{i}/{len(faire)} {id} {d:.1f} s', flush=True)
