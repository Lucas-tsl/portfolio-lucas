// Vraies faces des produits, découpées dans les photos officielles par tools/ville/faces.py.
// En rayon, une planche de vignettes suffit ; en main, l'image nette arrive et remplace la vignette sur la même texture.
import * as THREE from 'three';

const DOSSIER = 'catalogue/faces/';
const image = u => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });

/** Charge l'index et la planche. Sans eux, le jeu garde ses faces dessinées. */
export async function chargerFaces() {
  const [index, planche] = await Promise.all([fetch(DOSSIER + 'faces.json').then(r => r.ok ? r.json() : {}).catch(() => ({})), image(DOSSIER + 'planche.webp')]);
  const nettes = new Map(), matieres = new Map(), infos = cle => planche ? index[cle] : undefined;

  /** Peint la face, ou une zone de la face [x0, y0, x1, y1] en proportions, sur toute la surface W × H. */
  function peindre(x, W, H, cle, zone = [0, 0, 1, 1]) {
    const f = infos(cle); if (!f) return false;
    const net = nettes.get(cle)?.im, [a, b, l, h] = net ? [0, 0, net.width, net.height] : f.vignette;
    x.imageSmoothingQuality = 'high'; x.drawImage(net || planche, a + zone[0] * l, b + zone[1] * h, (zone[2] - zone[0]) * l, (zone[3] - zone[1]) * h, 0, 0, W, H); return true;
  }
  /** Peint le fard n° i d'une palette sur le rectangle X, Y, l, h. La face range un fard par case, en `colonnes`. */
  function peindreCase(x, cle, i, X, Y, l, h) {
    const { colonnes:c, cases } = infos(cle), r = Math.ceil(cases / c), a = i % c, b = Math.floor(i / c), e = .012;   // e : marge contre les cases voisines
    x.save(); x.translate(X, Y); peindre(x, l, h, cle, [(a + e) / c, (b + e) / r, (a + 1 - e) / c, (b + 1 - e) / r]); x.restore();
  }
  /** Peint le dos d'un tube ou d'un flacon, de X à X + l : les couleurs des deux bords de la face, fondues l'une dans l'autre. */
  function dos(x, l, H, cle, X = 0) {
    const n = 32, bande = (i, a, zone) => { x.save(); x.globalAlpha = a; x.translate(X + i * l / n - .5, 0); peindre(x, l / n + 1, H, cle, zone); x.restore(); };
    for (let i = 0; i < n; i++) { bande(i, 1, [.90, 0, .915, 1]); bande(i, i / (n - 1), [.085, 0, .10, 1]); }
  }
  /** Peint un tour complet : la face sur la moitié avant (l pixels, centrée) et un dos sans texte. fond : 'uni' (couleur de l'étiquette), 'plis' (le
      motif se replie depuis les bords), sinon les couleurs des bords fondues. */
  function enrouler(x, W, H, cle, l, fond) {
    const a = (W - l) / 2, q = l / 4, B = .16, bout = (X, s, zone) => { x.save(); x.translate(X, 0); x.scale(s, 1); peindre(x, q + .5, H, cle, zone); x.restore(); };
    if (fond === 'uni') { x.fillStyle = infos(cle).bord; x.fillRect(0, 0, W, H); }
    else if (fond === 'plis') { bout(a, -1, [0, 0, B, 1]); bout(a - 2 * q, 1, [0, 0, B, 1]); bout(a + l + q, -1, [1 - B, 0, 1, 1]); bout(a + l + q, 1, [1 - B, 0, 1, 1]); }
    else [a + l, a - l].forEach(X => dos(x, l, H, cle, X));
    x.save(); x.translate(a, 0); peindre(x, l, H, cle); x.restore();
  }
  /** Appelle suite() quand l'image nette est là. Elle n'est demandée qu'au premier produit pris en main. */
  function affiner(cle, suite) {
    if (!infos(cle)) return; let n = nettes.get(cle); if (n?.im) return;
    if (!n) { nettes.set(cle, n = { im:null, attente:[] }); image(`${DOSSIER}${cle}.webp`).then(i => { n.im = i; if (i) n.attente.forEach(f => f()); n.attente = []; }); }
    n.attente.push(suite);
  }
  /** Texture dessinée par draw, redessinée une fois l'image nette reçue. */
  function texture(W, H, cle, draw, fin = true) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const faire = () => { x.save(); x.clearRect(0, 0, W, H); draw(x, W, H); x.restore(); t.needsUpdate = true; };
    faire(); if (fin) affiner(cle, faire); return t;
  }
  /** Matière d'une face entière ou d'une zone. miroir : le motif se répète en se retournant, sans raccord visible. */
  function matiere(cle, fin, { zone, miroir, pour, ...o } = {}) {
    const f = infos(cle); if (!f) return null; const k = [cle, !!fin, zone, !!miroir, pour].join('|'); if (matieres.has(k)) return matieres.get(k);
    const z = zone || [0, 0, 1, 1], r = f.ratio * (z[3] - z[1]) / (z[2] - z[0]), L = fin ? 1024 : 176;
    const t = texture(Math.round(r > 1 ? L / r : L), Math.round(r > 1 ? L : L * r), cle, (x, W, H) => peindre(x, W, H, cle, zone), fin);
    if (miroir) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
    const m = new THREE.MeshStandardMaterial({ map:t, roughness:.5, envMapIntensity:.45, ...o }); matieres.set(k, m); return m;
  }
  return { infos, peindre, peindreCase, enrouler, dos, affiner, texture, matiere };
}
