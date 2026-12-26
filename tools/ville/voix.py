"""Voix des personnages : enregistre les phrases listées par voix.mjs.

    pip install sherpa-onnx numpy        # et ffmpeg, node
    python3 tools/ville/voix.py --modele DOSSIER [--refaire FICHIER ...]

DOSSIER contient le modèle Supertonic 3 au format sherpa-onnx (duration_predictor.onnx, text_encoder.onnx,
vector_estimator.onnx, vocoder.onnx, tts.json, unicode_indexer.bin, voice.bin), voir docs/ville/README.md.
Écrit public/ville/voix/<empreinte>.mp3 et l'index public/ville/catalogue/voix.json. Seules les phrases nouvelles
ou modifiées sont calculées ; les enregistrements qui ne servent plus sont supprimés.
"""
import argparse, hashlib, json, os, subprocess
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

RACINE = Path(__file__).resolve().parents[2]
SORTIE = RACINE / 'public/ville/voix'
INDEX = RACINE / 'public/ville/catalogue/voix.json'
FICHIERS = ['duration_predictor.onnx', 'text_encoder.onnx', 'vector_estimator.onnx', 'vocoder.onnx', 'tts.json', 'unicode_indexer.bin', 'voice.bin']
ETAPES, DEBIT, NIVEAU, CRETE, SILENCE = 16, 15.5, .1, .84, .008   # étapes de calcul, caractères par seconde, volume moyen de la parole, crête maximale, seuil de silence
moteur = None


def empreinte(l):
    return hashlib.sha1(f"supertonic-3|{ETAPES}|{DEBIT}|{l['timbre']}|{l['vitesse']}|{l['dit']}".encode()).hexdigest()[:12]


def preparer(modele, fils):
    global moteur
    import sherpa_onnx as s
    moteur = s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(
        supertonic=s.OfflineTtsSupertonicModelConfig(*[str(Path(modele) / f) for f in FICHIERS]), num_threads=fils)))


def dire(l, vitesse, etapes):
    """La phrase, sans les silences du début et de la fin."""
    import sherpa_onnx as s
    g = s.GenerationConfig()
    g.sid, g.speed, g.num_steps, g.extra = l['timbre'], vitesse, etapes, {'lang': 'fr'}
    audio = moteur.generate(l['dit'], g)
    x, hz = np.array(audio.samples, np.float32), audio.sample_rate
    fort = np.flatnonzero(np.abs(x) > SILENCE)
    return x[max(0, fort[0] - int(.03 * hz)):fort[-1] + int(.12 * hz)], hz


def enregistrer(l):
    # le modèle presse les phrases courtes : un brouillon donne leur débit, puis on ralentit jusqu'à une parole posée
    brouillon, hz = dire(l, 1, 4)
    debit = len(l['dit']) / (len(brouillon) / hz)
    x, hz = dire(l, l['vitesse'] * min(1, max(.72, DEBIT / debit)), ETAPES)
    bloc = x[:len(x) // 1024 * 1024].reshape(-1, 1024)
    force = np.sqrt((bloc ** 2).mean(1))
    x = x * min(NIVEAU / np.sqrt((force[force > .02] ** 2).mean()), CRETE / np.abs(x).max())   # même volume pour tous
    n = int(.012 * hz)
    x[:n] *= np.linspace(0, 1, n)
    x[-n * 4:] *= np.linspace(1, 0, n * 4)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(hz), '-ac', '1', '-i', '-', '-ar', '32000', '-c:a', 'libmp3lame', '-b:a', '56k',
                    '-map_metadata', '-1', str(SORTIE / f"{empreinte(l)}.mp3")], input=x.astype('<f4').tobytes(), check=True)
    return empreinte(l), round(len(x) / hz, 2)


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--modele', required=True)
    a.add_argument('--refaire', nargs='*', default=[], help='empreintes à recalculer : le résultat change un peu à chaque fois')
    a = a.parse_args()
    lignes = json.loads(subprocess.run(['node', str(RACINE / 'tools/ville/voix.mjs')], capture_output=True, text=True, check=True).stdout)
    SORTIE.mkdir(exist_ok=True)
    avant = {f: d for v in (json.loads(INDEX.read_text()) if INDEX.exists() else {}).values() for f, d in v.values()}
    durees = {f: d for f, d in avant.items() if (SORTIE / f'{f}.mp3').exists() and f not in a.refaire}
    faire = list({empreinte(l): l for l in lignes if empreinte(l) not in durees}.values())
    print(len(lignes), 'phrases,', len(faire), 'à enregistrer', flush=True)
    if faire:
        n = min(4, os.cpu_count() or 1)
        with ProcessPoolExecutor(n, initializer=preparer, initargs=(a.modele, max(1, (os.cpu_count() or 1) // n))) as P:
            for i, (f, d) in enumerate(P.map(enregistrer, faire), 1):
                durees[f] = d
                if i % 50 == 0: print(i, flush=True)
    index = {}
    for l in lignes:
        index.setdefault(l['voix'], {})[l['texte']] = [empreinte(l), durees[empreinte(l)]]
    INDEX.write_text('{\n' + ',\n'.join(f' {json.dumps(v)}: {{\n' + ',\n'.join(f'  {json.dumps(t, ensure_ascii=False)}: {json.dumps(e)}' for t, e in L.items()) + '\n }' for v, L in index.items()) + '\n}\n')
    utiles = {e[0] for L in index.values() for e in L.values()}
    for f in SORTIE.glob('*.mp3'):
        if f.stem not in utiles: f.unlink()
    print(sum(f.stat().st_size for f in SORTIE.glob('*.mp3')) // 1000, 'ko')
