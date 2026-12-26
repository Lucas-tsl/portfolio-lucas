"""Voix anglaises des personnages : les phrases de voix.mjs (ce dossier), avec le moteur de tools/ville/voix.py et les mêmes voix.

    node tools/ville/anglais/generer.mjs
    python3 tools/ville/anglais/voix.py --modele DOSSIER --ecoute DOSSIER [--carte] [--refaire EMPREINTE ...]

Écrit public/ville/voix-en/<empreinte>.mp3 et public/ville/catalogue/voix-en.json. On peut interrompre et relancer.
"""
import argparse, json, multiprocessing, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import voix   # tools/ville/voix.py : le dossier parent passe avant celui-ci

decouper = voix.morceaux
# hors accolades, l'anglais ; entre accolades, un nom français : l'inverse de la version française
voix.morceaux = lambda dit: [(t, {'fr': 'en', 'en': 'fr'}[g]) for t, g in decouper(dit)]
voix.SORTIE = voix.RACINE / 'public/ville/voix-en'
INDEX = voix.RACINE / 'public/ville/catalogue/voix-en.json'


def preparer(*b):   # définies ici : chaque processus relit ce fichier, donc applique les réglages ci-dessus
    voix.preparer(*b)


def enregistrer(l):
    return voix.enregistrer(l)


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--modele', required=True)
    a.add_argument('--ecoute', required=True)
    a.add_argument('--refaire', nargs='*', default=[])
    a.add_argument('--carte', action='store_true')
    a = a.parse_args()
    lignes = json.loads(subprocess.run(['node', str(Path(__file__).with_name('voix.mjs'))], capture_output=True, encoding='utf-8', check=True).stdout)
    voix.SORTIE.mkdir(exist_ok=True)
    faire = list({voix.empreinte(l): l for l in lignes if voix.empreinte(l) in a.refaire or not (voix.SORTIE / f'{voix.empreinte(l)}.mp3').exists()}.values())
    print(len(lignes), 'phrases,', len(faire), 'à enregistrer', flush=True)
    if faire:
        os.environ.update(ONEDNN_PRIMITIVE_CACHE_CAPACITY='32', MALLOC_ARENA_MAX='2')
        with ProcessPoolExecutor(1 if a.carte else 2, max_tasks_per_child=None if a.carte else 40, mp_context=multiprocessing.get_context('spawn'), initializer=preparer, initargs=(a.modele, a.ecoute, 4 if a.carte else 2, a.carte)) as P:
            for i, (f, n, l, entendu) in enumerate(P.map(enregistrer, faire), 1):
                print(f"{i} {f} {n:.2f} {l['voix']} | {l['dit']}" + ('' if n >= .9 else f' => {entendu}'), flush=True)
    index = {}
    for l in lignes: index.setdefault(l['voix'], {})[l['texte']] = [voix.empreinte(l), voix.duree(voix.empreinte(l))]
    INDEX.write_text(json.dumps(index, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
    utiles = {e[0] for L in index.values() for e in L.values()}
    for f in voix.SORTIE.glob('*.mp3'):
        if f.stem not in utiles: f.unlink()
