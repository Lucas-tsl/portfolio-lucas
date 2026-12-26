"""Prépare la recherche par le sens (js/recherche.js, src/lib/ville-recherche.ts).
Chaque phrase d'envies.json et chaque fiche du catalogue devient un vecteur, avec le modèle bge-m3 que Workers AI utilise pour la phrase du visiteur.

  pip install onnxruntime 'tokenizers<0.23' numpy huggingface_hub
  python3 tools/ville/envies.py            # après un changement d'envies.json ou l'arrivée d'un produit
  python3 tools/ville/envies.py --essai    # refait aussi les phrases d'essai de src/lib/ville-recherche.essais.json

Le modèle (2,3 Go) est téléchargé une seule fois. BGE_M3 donne un dossier déjà prêt. Compter une minute."""
import hashlib, json, os, pathlib, subprocess, sys
import numpy as np, onnxruntime
from tokenizers import Tokenizer

RACINE = pathlib.Path(__file__).resolve().parents[2]
CATALOGUE, SORTIE = RACINE / "public/ville/catalogue", RACINE / "public/ville/recherche"
ESSAIS = RACINE / "src/lib/ville-recherche.essais.json"
LIRE = """
import { readFileSync } from 'node:fs'; import { construireFiches } from './public/ville/js/vendeur-savoir.js';
const lire = (f) => JSON.parse(readFileSync('public/' + f)), c = (f) => lire('ville/catalogue/' + f + '.json'), sites = c('sites'), L = [];
for (const boutique of ['senteurs', 'physiomins', 'jozz', 'pureden'])
  for (const f of construireFiches({ boutique, gamme: c('gamme'), sites, conseils: c('conseils'), vendeurs: c('vendeurs'), jozz: lire('essayage/catalogue.json').produits }))
    if (!f.sensible) L.push({ boutique, ref: f.ref, nom: f.nom, type: f.type, atout: f.atout, faits: f.faits, teintes: f.teintes, desc: sites[boutique]?.[f.ref]?.desc });
console.log(JSON.stringify(L));
"""

def modele():
    dossier = os.environ.get("BGE_M3")
    if not dossier:
        from huggingface_hub import snapshot_download
        dossier = snapshot_download("Xenova/bge-m3", allow_patterns=["tokenizer.json", "onnx/model.onnx", "onnx/model.onnx_data"])
    t = Tokenizer.from_file(f"{dossier}/tokenizer.json"); t.enable_truncation(320); t.enable_padding(pad_id=1, pad_token="<pad>")
    return t, onnxruntime.InferenceSession(f"{dossier}/onnx/model.onnx", providers=["CPUExecutionProvider"])

def vecteurs(m, textes, lot=32):
    t, s = m; R = np.zeros((len(textes), 1024), np.float32); ordre = np.argsort([len(x) for x in textes])
    for i in range(0, len(textes), lot):
        k = ordre[i:i + lot]; E = t.encode_batch([textes[j] for j in k])
        v = s.run(None, {"input_ids": np.array([e.ids for e in E]), "attention_mask": np.array([e.attention_mask for e in E])})[0][:, 0]
        R[k] = v / np.linalg.norm(v, axis=1, keepdims=True)
    return R

def fiche(f):   # chez Physiomins, seuls le goût et la portion : jamais un effet
    d = f["faits"] if f["boutique"] == "physiomins" or not f.get("desc") else f["desc"][:700]
    return " ".join(f"{f['nom']}. {f['type']}. {f.get('atout') or ''}. {d} {', '.join(f.get('teintes') or [])}".split())

def octets(V): return np.round(V / np.abs(V).max(axis=1, keepdims=True) * 127).astype(np.int8)

def main():
    fiches = json.loads(subprocess.run(["node", "--input-type=module", "-e", LIRE], cwd=RACINE, capture_output=True, text=True, check=True).stdout)
    envies = json.loads((CATALOGUE / "envies.json").read_text()); m = modele()
    propres = lambda f: envies["produits"].get(f["boutique"], {}).get(f["ref"], []); du_type = lambda f: envies["types"].get(f["boutique"], {}).get(f["type"], [])
    for f in fiches:
        if not propres(f): print("sans envie, trouvé par sa description :", f["boutique"], f["ref"], f["nom"])
    phrases = sorted({p for b in envies["produits"].values() for L in b.values() for p in L} | {p for b in envies["types"].values() for L in b.values() for p in L})
    P, F = vecteurs(m, phrases, 64), vecteurs(m, [fiche(f) for f in fiches], 16); rang = {p: i for i, p in enumerate(phrases)}
    # ce qui rapproche une ligne de toutes les autres : retiré à la recherche, sinon une fiche très courte sortirait partout
    G = P @ P.T; np.fill_diagonal(G, 0); biais = np.concatenate([G.sum(1) / (len(P) - 1), (F @ P.T).mean(1)])
    SORTIE.mkdir(exist_ok=True); octets(np.concatenate([P, F])).tofile(SORTIE / "vecteurs.bin")
    index = {"note": "Produit par tools/ville/envies.py : ne pas modifier à la main.", "modele": "bge-m3", "dim": 1024,
             "empreinte": hashlib.sha256("\n".join(phrases).encode()).hexdigest(), "biais": [round(float(b), 4) for b in biais],
             "fiches": {f"{f['boutique']}/{f['ref']}": {"fiche": len(P) + i, "envies": [rang[p] for p in propres(f)] or [len(P) + i], "type": [rang[p] for p in du_type(f)]} for i, f in enumerate(fiches)}}
    (SORTIE / "index.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(len(phrases), "phrases,", len(fiches), "fiches")
    if "--essai" in sys.argv:
        import base64
        E = json.loads(ESSAIS.read_text()); V = octets(vecteurs(m, [e["sens"] for e in E], 8))
        for e, v in zip(E, V): e["vecteur"] = base64.b64encode(v.tobytes()).decode()
        ESSAIS.write_text("[\n" + ",\n".join(" " + json.dumps(e, ensure_ascii=False) for e in E) + "\n]\n")

main()
