// Vitrines des boutiques : produits exposés derrière la vitre, factice géant, écran qui passe le film de la marque,
// affiche et bandeau défilant qui reprennent les messages du haut du site de la marque.
//  · les offres sont lues en direct (/api/ville-bandeaux) ; sans réponse, seules restent les phrases permanentes de vitrines.json ;
//  · un seul film tourne à la fois, celui de la vitrine que l'on regarde, et il n'est chargé qu'à ce moment ;
//  · mouvement réduit ou économie de données : image fixe, bandeau immobile.
import * as THREE from 'three';

const SOL = .1, HAUT = 1.12, FOND = 5.33, BORD = 5.83;  // plateau : du sol intérieur au bas de la vitre, dans l'épaisseur de la devanture
const CENTRE = 4.25, LARGE = 3.5, MOITIE = .87;         // une vitre de chaque côté de la porte, un montant en son milieu
const FONDS = .5, GRADIN = .2;                           // panneau de fond, qui détache les produits de la boutique ; second gradin
const PRES = 15, LOIN = 26;                             // mètres devant la façade : le film tourne ; les factices et supports sont dessinés
const AFFICHE = 9, RELIRE = 30 * 60;                    // secondes entre deux messages ; entre deux lectures des bandeaux
const BANDE = .17, TOILE = 4096, VITESSE = 70;          // bandeau : hauteur (m), longueur maximale (pixels), défilement (pixels par seconde)
const DOUX = { jour:.8, nuit:.4 };                      // luminosité des écrans : jamais un blanc pur, encore moins la nuit

export function creerVitrines({ scene, mesh, geo, mat, bAdd, bake, lowPoly, garnir, trouver, buildProduct, sizeOf, solid, darker, wrapText, interactables, occluders, donnees }) {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, econome = !!navigator.connection?.saveData;
  const lieux = [], v = new THREE.Vector3();
  let actif = null, horloge = 0, relire = 0, reprise = 0;

  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, x:c.getContext('2d'), t }; };
  const domaine = (l) => new URL(l.d.site).hostname.replace('www.', '');

  /* ---------- Messages ---------- */
  const insecables = (texte) => texte.replace(/ (?=[!?:;»%€]|\p{Extended_Pictographic})/gu, '\u00a0');   // pas de « ! » seul à la ligne
  const messages = (l) => [...l.direct.map(texte => ({ texte:insecables(texte), direct:true })), ...l.d.messages.map(texte => ({ texte:insecables(texte) }))];
  function dessinerAffiche(l) {
    const { c:{ width:w, height:h }, x, t } = l.affiche, L = messages(l), m = L[l.tour % L.length], b = l.brand;
    x.fillStyle = b.accent; x.fillRect(0, 0, w, h); x.fillStyle = b.primary; x.fillRect(0, 0, w, h * .25);
    const g = l.logo, e = g.complete && g.naturalWidth ? Math.min(w * .72 / g.naturalWidth, h * .16 / g.naturalHeight) : 0; if (e) x.drawImage(g, (w - g.naturalWidth * e) / 2, h * .125 - g.naturalHeight * e / 2, g.naturalWidth * e, g.naturalHeight * e);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    let k = 62, lignes; do { k -= 3; x.font = `700 ${k}px Georgia, serif`; lignes = wrapText(x, m.texte, w - 70); } while (k > 26 && (lignes.length * k * 1.24 > h * .5 || lignes.some(q => x.measureText(q).width > w - 60)));
    x.fillStyle = darker(b.primary, .8); lignes.forEach((q, i) => x.fillText(q, w / 2, h * .54 + (i - (lignes.length - 1) / 2) * k * 1.24));
    x.fillStyle = b.primary; x.fillRect(w / 2 - 34, h * .85, 68, 4);
    x.font = '600 24px system-ui, sans-serif'; x.fillText(m.direct ? `En ce moment sur ${domaine(l)}` : domaine(l), w / 2, h * .92, w - 50);
    t.needsUpdate = true;
  }
  function dessinerBandeau(l) {                         // la toile a la longueur exacte des phrases : le défilement ne montre pas de raccord
    const { c, x, t } = l.bandeau, L = messages(l), police = '600 50px system-ui, sans-serif', vue = LARGE / BANDE * c.height, texte = calme ? L[0].texte : L.map(m => `${m.texte}   ✦   `).join('');
    x.font = police; const w = x.measureText(texte).width, n = Math.max(1, Math.floor(TOILE / w)); c.width = calme ? vue : Math.min(TOILE, Math.round(w * n));
    x.fillStyle = l.brand.primary; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff8ea'; x.textBaseline = 'middle'; x.font = police;
    if (calme) { x.textAlign = 'center'; x.fillText(texte, vue / 2, c.height / 2, vue - 60); } else { x.scale(c.width / (w * n), 1); for (let i = 0; i < n; i++) x.fillText(texte, i * w, c.height / 2); }
    t.repeat.x = vue / c.width; t.dispose(); t.needsUpdate = true;   // la taille a changé : la texture est renvoyée en entier
  }
  const redessiner = (l) => { l.tour = 0; dessinerAffiche(l); dessinerBandeau(l); };
  async function lireBandeaux() {
    let lu = {}; try { const r = await fetch('/api/ville-bandeaux'); if (r.ok) lu = await r.json(); } catch { /* hors ligne : phrases permanentes */ }
    for (const l of lieux) {
      const direct = Array.isArray(lu[l.brand.id]) ? lu[l.brand.id].filter(m => typeof m === 'string' && !l.d.messages.some(p => m.includes(p))) : [];
      if (direct.join() !== l.direct.join()) { l.direct = direct; redessiner(l); }
    }
  }

  /* ---------- Construction ---------- */
  function support(l, w, h, x, y, matiere) {            // cadre sur deux pieds : écran ou affiche, dos uni vers la boutique
    const noir = mat('#1d1b1a', { roughness:.45, metalness:.3 }), z = FOND + .1, o = { base:l.base, shadow:false };
    bAdd(noir, geo('box', w + .05, h + .05, .035), x, y, z, o); bAdd(mat(l.brand.primary, { roughness:.6 }), geo('box', w, h, .006), x, y, z - .02, o);
    [-1, 1].forEach(k => bAdd(noir, geo('box', .03, y - h / 2 - HAUT, .03), x + k * w * .3, (y - h / 2 + HAUT) / 2, z, o));
    const p = mesh(geo('plane', w, h), matiere, x, y, z + .0185, l.vif); p.userData = { kind:'vitrine', brand:l.brand, libelle:`${l.brand.short} en vitrine : lire les messages`, court:'Lire' };
    interactables.push(p); return p;
  }
  /** s : groupe de la boutique ; stock : produits à fusionner avec ceux des rayons */
  function poser(s, brand, stock) {
    const d = donnees[brand.id]; if (!d) return;
    const l = { brand, d, base:s.matrixWorld, inverse:s.matrixWorld.clone().invert(), vif:new THREE.Group(), fixe:new THREE.Group(), direct:[], tour:0, logo:new Image(), film:null, affiche:toile(480, 720), bandeau:toile(TOILE, 100) };
    l.vif.applyMatrix4(s.matrixWorld); scene.add(l.vif, l.fixe); lieux.push(l);
    const bois = mat(brand.style?.shelfWood || '#f4f1ea', { roughness:.55 }), corps = mat(brand.style?.shelfSide || '#d9cfc0', { roughness:.7 }), laiton = mat('#c9a45c', { metalness:.85, roughness:.28 }), o = { base:l.base, shadow:false };
    const basic = (map) => { const m = new THREE.MeshBasicMaterial({ map }); m.color.setScalar(DOUX.jour); return m; };
    l.mAffiche = basic(l.affiche.t); l.mBandeau = basic(l.bandeau.t); l.bandeau.t.wrapS = THREE.RepeatWrapping;
    l.fixeImage = new THREE.TextureLoader().load(`ecrans/${brand.id}.webp`); l.fixeImage.colorSpace = THREE.SRGBColorSpace; l.mEcran = basic(l.fixeImage);
    [['gauche', -1], ['droite', 1]].forEach(([cote, sd]) => {
      const c = sd * CENTRE, D = d[cote], ecran = c + (D.ecran ? -sd : sd) * MOITIE, coin = 2 * c - ecran,   // affiche ou écran sur une moitié, produit géant sur l'autre
        y = (HAUT + SOL) / 2, z = (FOND + BORD) / 2;
      bAdd(corps, geo('box', LARGE, HAUT - SOL - .03, BORD - FOND - .02), c, y - .015, z, o); bAdd(bois, geo('box', LARGE, .03, BORD - FOND), c, HAUT - .015, z, o); bAdd(laiton, geo('box', LARGE, .012, .008), c, HAUT - .036, BORD, o);
      solid(s, c, z, LARGE, BORD - FOND, 0, HAUT); occluders.push(solid(s, c, FOND + .01, LARGE, .02, 0, HAUT + FONDS));   // de l'intérieur, on ne vise pas les produits à travers le fond
      mesh(geo('plane', LARGE, BANDE), l.mBandeau, c, HAUT - .13, BORD + .003, l.vif);
      const w = D.ecran ? .66 : .78;
      if (D.ecran) support(l, w, w * 16 / 9, ecran, HAUT + .05 + w * 8 / 9, l.mEcran);
      else { const h = w * 1.5; support(l, w, h, ecran, HAUT + .05 + h / 2, l.mAffiche); }
      bAdd(mat(brand.accent, { roughness:.8 }), geo('box', LARGE, FONDS, .02), c, HAUT + FONDS / 2, FOND + .01, o); bAdd(laiton, geo('box', LARGE, .014, .026), c, HAUT + FONDS, FOND + .01, o);
      const rang = ([devant, derriere], x, large) => {   // deux gradins de produits
        garnir(s, { x, y:HAUT, z:BORD - .02, w:large, max:2 }, devant, brand, stock, ''); if (!derriere) return;
        bAdd(bois, geo('box', large, GRADIN, .2), x, HAUT + GRADIN / 2, FOND + .13, o); garnir(s, { x, y:HAUT + GRADIN, z:FOND + .24, w:large, max:2 }, derriere, brand, stock, '');
      };
      (D.ecran || D.affiche).forEach((r, i) => rang(r, ecran + (i ? 1 : -1) * (w / 2 + .25), .44));
      const p = trouver(brand, D.geant); let demi = .16;
      if (p) {                                          // factice : le produit à 60 ou 70 cm de haut, sur un socle rond
        const t = sizeOf(p, brand), k = Math.min(.72 / t.y, .6 / t.x, .36 / t.z), g = buildProduct(p, brand); demi = Math.max(.2, t.x * k / 2);
        g.scale.setScalar(k); g.position.set(coin, HAUT + .1, z); g.applyMatrix4(l.base); bake(lowPoly(g), l.fixe);
        bAdd(mat(brand.primary, { roughness:.5 }), geo('cyl', .21, .23, .1, 36), coin, HAUT + .05, z, o); bAdd(laiton, geo('cyl', .232, .232, .012, 36), coin, HAUT + .006, z, o);
      }
      D.autour.forEach((r, i) => rang(r, coin + (i ? 1 : -1) * (demi + (.84 - demi) / 2), .8 - demi));
    });
    l.logo.onload = () => dessinerAffiche(l); l.logo.src = brand.logoW; redessiner(l);
  }

  /* ---------- Film ---------- */
  async function lancerFilm(l) {
    if (l.film) { l.film.play?.().catch(() => {}); return; }
    const f = l.film = document.createElement('video'); f.muted = f.loop = f.playsInline = true; f.disableRemotePlayback = true;
    try {
      const r = await fetch(`ecrans/${l.brand.id}.mp4`); if (!r.ok) throw new Error(`film : ${r.status}`);
      f.src = URL.createObjectURL(await r.blob());
      const t = new THREE.VideoTexture(f); t.colorSpace = THREE.SRGBColorSpace;
      const montrer = () => { l.mEcran.map = t; };      // seulement quand une image du film est arrivée : avant, l'écran serait noir
      if (f.requestVideoFrameCallback) f.requestVideoFrameCallback(montrer); else f.addEventListener('timeupdate', montrer, { once:true });
      if (actif === l) await f.play();
    } catch (e) { if (e.name !== 'AbortError') console.warn(`Vitrine ${l.brand.id}, image fixe conservée :`, e.message); }
  }
  const couper = (l) => l?.film?.pause();
  document.addEventListener('visibilitychange', () => { if (document.hidden) { couper(actif); actif = null; } });

  /** nuit : 0 en plein jour, 1 la nuit ; visite : faux pendant le chargement et l'accueil, où aucun film n'est téléchargé */
  function avancer(dt, camera, nuit, visite) {
    if (!lieux.length) return;
    if ((relire -= dt) <= 0) { relire = RELIRE; lireBandeaux(); }
    let proche = null, mieux = PRES;
    for (const l of lieux) {
      v.copy(camera.position).applyMatrix4(l.inverse); const devant = v.z - 6, ecart = Math.hypot(Math.max(0, Math.abs(v.x) - 6), devant);
      l.fixe.visible = l.vif.visible = Math.hypot(v.x, devant) < LOIN;
      if (devant > -.2 && ecart < mieux) { mieux = ecart; proche = l; }
    }
    if (proche) {
      const k = DOUX.jour + (DOUX.nuit - DOUX.jour) * nuit; [proche.mEcran, proche.mAffiche, proche.mBandeau].forEach(m => m.color.setScalar(k));
      if (!calme) proche.bandeau.t.offset.x = (proche.bandeau.t.offset.x + dt * VITESSE / proche.bandeau.c.width) % 1;
      if ((horloge += dt) > AFFICHE) { horloge = 0; proche.tour++; dessinerAffiche(proche); }
    }
    const film = !visite || calme || econome || document.hidden ? null : proche;
    if (film !== actif) { couper(actif); actif = film; if (film) lancerFilm(film); }
    else if (film?.film?.src && film.film.paused && (reprise -= dt) <= 0) { reprise = 1; lancerFilm(film); }   // le navigateur a mis le film en pause : on le relance
  }

  return { poser, avancer, messages:(brand) => { const l = lieux.find(q => q.brand === brand); return { site:l.d.site, domaine:domaine(l), liste:messages(l) }; }, lieux, get actif() { return actif; } };
}
