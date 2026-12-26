"""Voix des personnages : enregistre les phrases listées par voix.mjs, avec Chatterbox Multilingual.

    pip install chatterbox-tts faster-whisper "setuptools<81"        # et ffmpeg, node
    python3 tools/ville/voix.py --modele DOSSIER --ecoute DOSSIER [--carte] [--refaire EMPREINTE ...]

--modele : fichiers du modèle, --ecoute : modèle Whisper small (CTranslate2), voir docs/ville/README.md.
--carte : calcule sur la carte graphique NVIDIA (4 Go libres), bien plus vite, et tente plus de prises par phrase.
Chaque voix imite tools/ville/voix-modeles/<voix>.flac. Chaque phrase est réécoutée par reconnaissance vocale et
recommencée si elle ne correspond pas au texte. Écrit public/ville/voix/<empreinte>.mp3 et l'index
public/ville/catalogue/voix.json. Seules les phrases nouvelles ou modifiées sont calculées : on peut interrompre et relancer.
"""
import argparse, difflib, functools, gc, hashlib, json, multiprocessing, os, random, re, subprocess, unicodedata
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

RACINE = Path(__file__).resolve().parents[2]
SORTIE = RACINE / 'public/ville/voix'
INDEX = RACINE / 'public/ville/catalogue/voix.json'
MODELES = RACINE / 'tools/ville/voix-modeles'
ACCEPTE = [.9, .9, .82, .7]                # un essai par nombre : ressemblance suffisante entre le texte et ce qui est entendu
NIVEAU, CRETE, SILENCE = .1, .84, .008     # volume moyen de la parole, crête maximale, seuil de silence
moteur = oreille = None
voix, debuts = {}, {}


def empreinte(l):
    modele = hashlib.sha1((MODELES / f"{l['voix']}.flac").read_bytes()).hexdigest()
    return hashlib.sha1(f"chatterbox-v3|{modele}|{l['dit']}".encode()).hexdigest()[:12]


def preparer(modele, ecoute, fils, carte=False):
    global moteur, oreille, ACCEPTE
    import torch
    from chatterbox.models.s3gen import S3Gen
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    from faster_whisper import WhisperModel
    torch.set_num_threads(fils)
    charger = S3Gen.load_state_dict

    def tolerer(self, etat, strict=True, **k):   # le fichier v3 ne contient pas deux tables, que le programme calcule lui-même
        r = charger(self, etat, strict=False, **k)
        assert set(r.missing_keys) <= {'tokenizer._mel_filters', 'tokenizer.window'} and not r.unexpected_keys, r
        return r
    S3Gen.load_state_dict = tolerer
    moteur = ChatterboxMultilingualTTS.from_local(Path(modele), 'cuda' if carte else 'cpu')
    if carte: ACCEPTE = [.95, .95, .95, .9, .9, .9, .85, .8]
    calcul = moteur.s3gen.flow.inference

    def alleger(*b, **k):   # précision réduite : un tiers de temps en moins, même résultat à l'oreille de la machine
        with torch.autocast('cpu', torch.bfloat16):
            r = calcul(*b, **k)
        return tuple(t.float() if torch.is_tensor(t) and t.is_floating_point() else t for t in r) if isinstance(r, tuple) else r.float()
    if not carte: moteur.s3gen.flow.inference = alleger
    oreille = WhisperModel(ecoute, device='cpu', compute_type='int8', cpu_threads=fils)


def lettres(t):
    return re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode())


def note(x, hz, dit, langue):
    """Ressemblance entre le texte et ce que la reconnaissance vocale entend ; un débit anormal trahit un bafouillage."""
    y = np.interp(np.arange(0, len(x), hz / 16000), np.arange(len(x)), x).astype(np.float32)
    y = np.concatenate([np.zeros(4000, np.float32), y, np.zeros(8000, np.float32)])
    entendu = ' '.join(s.text for s in oreille.transcribe(y, language=langue, beam_size=2, without_timestamps=True)[0])
    r = difflib.SequenceMatcher(None, lettres(dit), lettres(entendu)).ratio()
    return r - (0 if 7 < len(dit) / (len(x) / hz) < 23 or len(dit) < 14 else .3), entendu


def silences(x, hz, garde=.25):
    """Au plus trois débuts de silence (120 ms ou plus) après le premier quart du son."""
    pas = int(.02 * hz)
    calme = [np.abs(x[i:i + pas]).max() < .02 for i in range(0, len(x) - pas, pas)]
    L = [i for i in range(1, len(calme) - 6) if not calme[i - 1] and all(calme[i:i + 6]) and any(not c for c in calme[i + 6:])]
    return [i * pas + int(.1 * hz) for i in L if i * pas > garde * len(x)][-3:]


def resserrer(x, hz, maxi=.45):
    """Ramène à `maxi` secondes les pauses plus longues au milieu d'une phrase : on y entend une hésitation."""
    pas = int(.01 * hz)
    calme = np.array([np.abs(x[i:i + pas]).max() < .014 for i in range(0, len(x), pas)])
    bords = np.flatnonzero(np.diff(np.r_[0, calme, 0]))
    garder = np.ones(len(x), bool)
    for a, b in zip(bords[::2], bords[1::2]):
        trop = (b - a) - int(maxi * 100)
        if a > 0 and b < len(calme) and trop > 0: garder[(a + b - trop) // 2 * pas:(a + b + trop) // 2 * pas] = False
    return x[garder]


def prise(nom, texte, langue):
    """La meilleure prise d'un texte dans une langue : (note, son au volume commun, ce qui est entendu)."""
    import torch
    if nom not in voix:
        moteur.prepare_conditionals(str(MODELES / f'{nom}.flac'), exaggeration=.5)
        voix[nom] = moteur.conds
    moteur.conds = voix[nom]
    mieux = None
    moteur.t3.inference = functools.partial(type(moteur.t3).inference, moteur.t3)
    dire, plafond = moteur.t3.inference, int(25 * (1.2 + len(texte) / 10))   # 25 jetons par seconde : sans plafond, une phrase courte peut continuer dans le vide
    moteur.t3.inference = lambda **k: dire(**{**k, 'max_new_tokens': plafond})
    for accepte in ACCEPTE:
        for c in moteur.t3.tfmr.layers: c.self_attn._forward_hooks.clear()   # chatterbox 0.1.7 en ajoute à chaque phrase sans les retirer : mémoire et lenteur
        torch.manual_seed(random.randrange(1 << 31))
        x, hz = moteur.generate(texte, language_id=langue, cfg_weight=.5, exaggeration=.5).squeeze(0).numpy(), moteur.sr
        fort = np.flatnonzero(np.abs(x) > SILENCE)
        if not len(fort): continue
        x = x[max(0, fort[0] - int(.03 * hz)):fort[-1] + int(.12 * hz)]      # sans les silences du début et de la fin
        n, entendu = note(x, hz, texte, langue)
        if n < .9:   # des sons ajoutés après la phrase ? on essaie de couper au dernier silence
            for fin in reversed(silences(x, hz)):
                m, e = note(x[:fin], hz, texte, langue)
                if m > n + .03: n, entendu, x = m, e, x[:fin]
        if not mieux or n > mieux[0]: mieux = n, x, entendu
        if mieux[0] >= accepte: break
    gc.collect()
    n, x, entendu = mieux
    bloc = x[:len(x) // 1024 * 1024].reshape(-1, 1024)
    force = np.sqrt((bloc ** 2).mean(1))
    x = x * min(NIVEAU / np.sqrt((force[force > .02] ** 2).mean()), CRETE / np.abs(x).max())   # même volume pour tous
    x = resserrer(x, hz)
    f = int(.012 * hz)
    x[:f] *= np.linspace(0, 1, f)
    x[-f * 4:] *= np.linspace(1, 0, f * 4)
    return n, x, entendu


def morceaux(dit):
    """« J'ai trouvé: Coffret {Eyessentials}. » : [("J'ai trouvé: Coffret,", 'fr'), ('Eyessentials.', 'en')]. Dans une seule
    phrase, Chatterbox lit les noms anglais à la française ; à part et en anglais, avec la même voix, ils sont bien dits."""
    L = [(t.strip(), 'en' if i % 2 else 'fr') for i, t in enumerate(re.split(r'[{}]', dit))]
    L = [(t, g) for t, g in L if re.search(r'\w', t)]
    return [(t if re.search(r'[.!?]$', t) else t.rstrip(':, ') + (',' if i < len(L) - 1 else '.'), g) for i, (t, g) in enumerate(L)]


def enregistrer(l):
    L, deux_points = morceaux(l['dit']), ': {' in l['dit']
    sons, notes, entendus = [], [], []
    for i, (texte, langue) in enumerate(L):
        cle = l['voix'], texte, langue
        r = debuts.get(cle) or prise(*cle)
        if langue == 'fr' and i == 0 and len(L) > 1 and r[0] >= .9: debuts[cle] = r   # « J'ai trouvé, » ressert d'un nom à l'autre
        if sons: sons.append(np.zeros(int((.16 if deux_points and i == 1 else .01) * moteur.sr), np.float32))
        notes.append(r[0]); sons.append(r[1]); entendus.append(r[2].strip())
    x = np.concatenate(sons)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(moteur.sr), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '56k',
                    '-map_metadata', '-1', str(SORTIE / f"{empreinte(l)}.mp3")], input=x.astype('<f4').tobytes(), check=True)
    return empreinte(l), min(notes), l, ' | '.join(entendus)


def duree(f):
    return round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(SORTIE / f'{f}.mp3')], capture_output=True, text=True, check=True).stdout), 2)


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--modele', required=True)
    a.add_argument('--ecoute', required=True)
    a.add_argument('--refaire', nargs='*', default=[], help='empreintes à recalculer : le résultat change à chaque fois')
    a.add_argument('--carte', action='store_true', help='calculer sur la carte graphique NVIDIA')
    a = a.parse_args()
    lignes = json.loads(subprocess.run(['node', str(RACINE / 'tools/ville/voix.mjs')], capture_output=True, encoding='utf-8', check=True).stdout)
    SORTIE.mkdir(exist_ok=True)
    faire = list({empreinte(l): l for l in lignes if empreinte(l) in a.refaire or not (SORTIE / f'{empreinte(l)}.mp3').exists()}.values())
    print(len(lignes), 'phrases,', len(faire), 'à enregistrer', flush=True)
    if faire:
        os.environ.update(ONEDNN_PRIMITIVE_CACHE_CAPACITY='32', MALLOC_ARENA_MAX='2')   # sinon la mémoire monte jusqu'à la saturation
        with ProcessPoolExecutor(1 if a.carte else 2, max_tasks_per_child=None if a.carte else 40, mp_context=multiprocessing.get_context('spawn'), initializer=preparer, initargs=(a.modele, a.ecoute, 4 if a.carte else 2, a.carte)) as P:
            for i, (f, n, l, entendu) in enumerate(P.map(enregistrer, faire), 1):
                print(f"{i} {f} {n:.2f} {l['voix']} | {l['dit']}" + ('' if n >= .9 else f' => {entendu}'), flush=True)
    index = {}
    for l in lignes:
        index.setdefault(l['voix'], {})[l['texte']] = [empreinte(l), duree(empreinte(l))]
    INDEX.write_text('{\n' + ',\n'.join(f' {json.dumps(v)}: {{\n' + ',\n'.join(f'  {json.dumps(t, ensure_ascii=False)}: {json.dumps(e)}' for t, e in L.items()) + '\n }' for v, L in index.items()) + '\n}\n', encoding='utf-8', newline='\n')
    utiles = {e[0] for L in index.values() for e in L.values()}
    for f in SORTIE.glob('*.mp3'):
        if f.stem not in utiles: f.unlink()
    print(sum(f.stat().st_size for f in SORTIE.glob('*.mp3')) // 1000, 'ko')
