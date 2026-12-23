// Labo de rendu : lecture des données de la boutique et visite à la première personne, communes aux trois versions.
// Les fichiers viennent de tools/ville/labo/assembler.py (Paquet) : en-tête JSON, puis tableaux rangés octet par octet.

const GENRES = { u4: Uint32Array, u2: Uint16Array, u1: Uint8Array, i1: Int8Array, f4: Float32Array };

export async function lirePaquet(url) {
  const reponse = await fetch(url);
  if (!reponse.ok) throw new Error(`${url} : ${reponse.status}`);
  let o = new Uint8Array(await reponse.arrayBuffer());
  // certains serveurs décompressent déjà le fichier : on ne le refait que s'il porte encore la signature gzip
  if (o[0] === 0x1f && o[1] === 0x8b) o = new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const n = new DataView(o.buffer).getUint32(0, true), entete = JSON.parse(new TextDecoder().decode(o.subarray(4, 4 + n)));
  const t = {};
  for (const [nom, [genre, lignes, colonnes, delta, debut]] of Object.entries(entete.tableaux)) {
    const T = GENRES[genre], b = T.BYTES_PER_ELEMENT, total = lignes * colonnes, octets = new Uint8Array(total * b), source = o.subarray(4 + n + debut);
    for (let c = 0; c < colonnes; c++) for (let i = 0; i < lignes; i++) for (let k = 0; k < b; k++) octets[(i * colonnes + c) * b + k] = source[k * total + c * lignes + i];
    const v = t[nom] = new T(octets.buffer);
    if (delta) for (let i = colonnes; i < total; i++) v[i] += v[i - colonnes];
  }
  return { ...entete, t };
}

// positions en mètres et coordonnées de texture en réels, le reste est envoyé tel quel à la carte graphique
export function famille(geo, nom) {
  const { t, base, cote, lots } = geo, p = t[nom + '_P'], u = t[nom + '_U'], [u0, v0, du, dv] = lots[nom + '_uv'], P = new Float32Array(p.length), U = new Float32Array(u.length);
  for (let i = 0; i < p.length; i++) P[i] = p[i] / 65535 * cote + base[i % 3];
  for (let i = 0; i < u.length; i += 2) { U[i] = u[i] / 65535 * du + u0; U[i + 1] = u[i + 1] / 65535 * dv + v0; }
  return { P, U, N: t[nom + '_N'], I: t[nom + '_I'], col: t[nom + '_col'], emi: t[nom + '_emi'], reg: t[nom + '_reg'], lots: lots[nom], matieres: geo.matieres[nom] };
}

export const FAMILLES = ['sol', 'bois', 'plafond', 'mur', 'objets', 'verre'], SURFACES = FAMILLES.slice(0, 4);   // SURFACES : éclairées par la carte de lumière
export const DONNEES = new URL('./donnees/', import.meta.url).href;
export const EXPOSITION = 1.02, CHAMP = 70;                            // réglages du jeu
export const PIECE = { min: [-7, 0, -6], max: [7, 5, 6], centre: [0, 2.5, 0] };   // boîte et point de vue du panorama de reflets

// mêmes points de vue pour les trois versions : position x, z puis point regardé x, y, z
export const VUES = {
  entree: [0, 5.2, 0, 1.9, -3], fond: [-1.2, 3.2, -2.5, 1.6, -4], caisse: [-3.4, -1.35, -3.8, 1.4, -3.8],
  coin: [3.2, -2.3, 5.75, 1.35, -4.75], gauche: [-1.2, 1.6, -6, 2.3, 1.2],
};
const YEUX = 1.65, VITESSE = 2.6;

export class Visite {
  constructor(toile, plan) {
    this.plan = plan; this.touches = new Set(); this.doigts = new Map(); this.aller('entree');
    const codes = { KeyW: 'av', ArrowUp: 'av', KeyS: 'ar', ArrowDown: 'ar', KeyA: 'g', ArrowLeft: 'g', KeyD: 'd', ArrowRight: 'd' };   // e.code : position des touches, donc ZQSD ou WASD
    addEventListener('keydown', (e) => { if (codes[e.code]) { this.touches.add(codes[e.code]); e.preventDefault(); } });
    addEventListener('keyup', (e) => this.touches.delete(codes[e.code])); addEventListener('blur', () => this.touches.clear());
    // souris : glisser pour regarder. Tactile : moitié gauche pour marcher, moitié droite pour regarder.
    toile.addEventListener('pointerdown', (e) => { toile.setPointerCapture(e.pointerId); this.doigts.set(e.pointerId, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, marche: e.pointerType === 'touch' && e.clientX < innerWidth / 2 }); });
    toile.addEventListener('pointermove', (e) => {
      const d = this.doigts.get(e.pointerId); if (!d) return;
      if (!d.marche) { this.lacet -= (e.clientX - d.x) * .0042; this.tangage = Math.max(-1.3, Math.min(1.3, this.tangage + (e.clientY - d.y) * .0042)); }
      d.x = e.clientX; d.y = e.clientY;
    });
    for (const n of ['pointerup', 'pointercancel']) toile.addEventListener(n, (e) => this.doigts.delete(e.pointerId));
  }
  aller(nom) {
    const [x, z, cx, cy, cz] = VUES[nom], dx = cx - x, dz = cz - z;
    this.x = x; this.z = z; this.lacet = Math.atan2(dx, -dz); this.tangage = Math.atan2(cy - YEUX, Math.hypot(dx, dz));
  }
  libre(x, z) { return Math.abs(x) < 6.75 && Math.abs(z) < 5.75 && this.plan[Math.floor((z + 6) * 10)]?.[Math.floor((x + 7) * 10)] !== '#'; }
  avancer(dt) {
    const T = this.touches; let av = T.has('av') - T.has('ar'), cote = T.has('d') - T.has('g');
    for (const d of this.doigts.values()) if (d.marche) { cote += (d.x - d.x0) / 60; av -= (d.y - d.y0) / 60; }
    const n = Math.hypot(av, cote); if (n < .05) return;
    const p = VITESSE * Math.min(dt, .1) * Math.min(1, n) / n, s = Math.sin(this.lacet), c = Math.cos(this.lacet), dx = (av * s + cote * c) * p, dz = (-av * c + cote * s) * p;
    const coince = !this.libre(this.x, this.z);                        // un point de vue posé dans un meuble ne doit pas bloquer
    if (coince || this.libre(this.x + dx, this.z)) this.x += dx;
    if (coince || this.libre(this.x, this.z + dz)) this.z += dz;
  }
  get oeil() { return [this.x, YEUX, this.z]; }
  get cible() { const c = Math.cos(this.tangage); return [this.x + Math.sin(this.lacet) * c, YEUX + Math.sin(this.tangage), this.z - Math.cos(this.lacet) * c]; }
}
