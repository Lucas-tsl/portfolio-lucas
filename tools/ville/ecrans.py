"""Monte les films muets des écrans de vitrine à partir de tools/ville/ecrans.json.
  python3 tools/ville/ecrans.py [jozz senteurs …]
Écrit public/ville/ecrans/<boutique>.mp4 (360 × 640, boucle) et <boutique>.webp (image fixe). Prérequis : ffmpeg, curl."""
import json, pathlib, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote

RACINE = pathlib.Path(__file__).resolve().parents[2]
SORTIE = RACINE / "public/ville/ecrans"
L, H, IPS, FONDU, PHOTO = 360, 640, 24, .5, 3.2          # PHOTO : durée d'un plan fixe, en secondes

def lancer(*a): return subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True).stdout

def plan(dossier, i, p):
    """Télécharge un plan et le ramène au format de l'écran, sans le son."""
    video = p["src"].endswith(".mp4"); brut, net = dossier / f"b{i}{'.mp4' if video else '.webp'}", dossier / f"n{i}.mp4"
    lancer("curl", "-fsSL", "-m", 60, "-A", "Mozilla/5.0", quote(p["src"], safe=":/%"), "-o", brut)
    if video:
        entree = ["-ss", p.get("de", 0), *(["-t", p["duree"]] if "duree" in p else []), "-i", brut]
        f = f"setpts=(PTS-STARTPTS)*{p.get('ralenti', 1)},fps={IPS},scale={L}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={L}:{H}"
    else:                                                 # photo : lent travelling avant ; calcul en double taille, sinon l'image tremble
        entree = ["-i", brut]
        f = (f"scale=-2:{H * 2}:flags=lanczos,crop={L * 2}:{H * 2}:'min(max(iw*{p.get('cadre', 50) / 100}-ow/2,0),iw-ow)':0,"
             f"zoompan=z='1+.0009*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={round(PHOTO * IPS)}:s={L}x{H}:fps={IPS}")
    lancer("ffmpeg", "-v", "error", "-y", *entree, "-vf", f + ",setsar=1,format=yuv420p", "-an", "-c:v", "libx264", "-crf", 14, "-preset", "fast", net)
    return net, float(lancer("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", net))

def film(boutique, plans):
    with tempfile.TemporaryDirectory() as d:
        with ThreadPoolExecutor(4) as t: P = list(t.map(lambda x: plan(pathlib.Path(d), *x), enumerate(plans)))
        P.append(P[0])                                    # le premier plan revient en fondu à la fin : la boucle ne saute pas
        filtre, avant, t = [], "0:v", 0.0
        for k in range(1, len(P)):
            t += P[k - 1][1] - FONDU; filtre.append(f"[{avant}][{k}:v]xfade=transition=fade:duration={FONDU}:offset={t:.3f}[x{k}]"); avant = f"x{k}"
        filtre.append(f"[{avant}]trim=start={FONDU}:end={t + FONDU:.3f},setpts=PTS-STARTPTS[v]")
        SORTIE.mkdir(exist_ok=True); mp4, fixe = SORTIE / f"{boutique}.mp4", SORTIE / f"{boutique}.webp"
        lancer("ffmpeg", "-v", "error", "-y", *[a for n, _ in P for a in ("-i", n)], "-filter_complex", ";".join(filtre), "-map", "[v]",
               "-c:v", "libx264", "-profile:v", "main", "-crf", 27, "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4)
        lancer("ffmpeg", "-v", "error", "-y", "-ss", 1, "-i", mp4, "-frames:v", 1, "-quality", 80, fixe)
        print(f"{boutique} : {t:.1f} s, {mp4.stat().st_size // 1024} Ko, image fixe {fixe.stat().st_size // 1024} Ko")

if __name__ == "__main__":
    donnees = json.loads((RACINE / "tools/ville/ecrans.json").read_text())
    for b in sys.argv[1:] or [k for k in donnees if k != "note"]: film(b, donnees[b])
