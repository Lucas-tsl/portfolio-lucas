// Personnage du visiteur : sept traits, codés en sept petits nombres (mêmes bornes que TRAITS dans src/salon/regles.ts).
import * as THREE from 'three';

const TRAITS = [3, 9, 5, 6, 4, 5, 2], ECHARPES = [null, '#c0262d', '#f2c14e', '#ffffff', '#2f6b3a'], CLE = 'novi-look';
const valide = (a) => Array.isArray(a) && a.length === TRAITS.length && a.every((n, i) => Number.isInteger(n) && n >= 0 && n < TRAITS[i]);

export function creerApparence({ renderer, person, SKINS, HAIRS, COATS, oublier, change }) {
  /** Personnage par défaut, tiré du pseudo : le même pseudo donne toujours le même personnage. */
  const depuis = (h) => { const f = h % 3 === 1; return [f ? 1 : 0, h % 9, (h * 3) % 5, (h * 5) % 6, f ? [1, 2][(h >> 1) % 2] : [0, 3][(h >> 2) % 2], h % 2 ? 1 + (h >> 1) % 4 : 0, h % 3 === 0 ? 1 : 0]; };
  const options = (a) => ({ femme:a[0] > 0, skirt:a[0] === 1, lashes:a[0] > 0, coat:COATS[a[1]], skin:SKINS[a[2]], hair:HAIRS[a[3]], hairStyle:a[4], scarf:ECHARPES[a[5]], santa:a[6] === 1 });
  let choisi = null; try { const a = JSON.parse(localStorage.getItem(CLE)); if (valide(a)) choisi = a; } catch { /* rien d'enregistré */ }

  /* ---------- Aperçu : le vrai personnage, dessiné une fois à chaque changement ---------- */
  const L = 300, H = 460; let studio = null;
  function dessiner(toile, a) {
    if (!studio) {
      const s = new THREE.Scene(), soleil = new THREE.DirectionalLight('#fff1dd', 2.6), c = new THREE.PerspectiveCamera(24, L / H, .1, 20); soleil.position.set(1.5, 3, 4); s.add(soleil, new THREE.HemisphereLight('#e6efff', '#b79f88', 1.7)); c.position.set(.9, 1.35, 4.7); c.lookAt(0, .93, 0);
      studio = { s, c, rt:new THREE.WebGLRenderTarget(L, H, { samples:4 }), px:new Uint8Array(L * H * 4) };
    }
    const p = person(options(a)), g = toile.getContext('2d'), im = g.createImageData(L, H); p.arms.forEach((b) => { b.rotation.x = -.05; }); studio.s.add(p.root); p.root.rotation.y = .12;
    const avant = renderer.getRenderTarget(), fond = renderer.getClearAlpha(); renderer.setRenderTarget(studio.rt); renderer.setClearAlpha(0); renderer.clear(); renderer.render(studio.s, studio.c); renderer.readRenderTargetPixels(studio.rt, 0, 0, L, H, studio.px); renderer.setRenderTarget(avant); renderer.setClearAlpha(fond);
    for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const i = ((H - 1 - y) * L + x) * 4, j = (y * L + x) * 4, k = studio.px[i + 3]; for (let q = 0; q < 3; q++) im.data[j + q] = 255 * Math.pow(Math.min(1, studio.px[i + q] / (k || 255)), 1 / 2.2); im.data[j + 3] = k; }   // la carte graphique rend en lumière linéaire, tête en bas
    g.putImageData(im, 0, 0); studio.s.remove(p.root); oublier(p);
  }

  /* ---------- Fenêtre de choix ---------- */
  const RANGS = [
    ['Tenue', 0, ['Veste et pantalon', 'Manteau et jupe', 'Manteau et pantalon']], ['Couleur du haut', 1, COATS], ['Peau', 2, SKINS], ['Coiffure', 4, ['Courte', 'Longue', 'Chignon', 'Mèche']], ['Cheveux', 3, HAIRS],
    ['Écharpe', 5, ['Sans', ...ECHARPES.slice(1)]], ['Bonnet de Noël', 6, ['Sans', 'Avec, pendant les fêtes']],
  ];
  const NOMS_COULEURS = { 1:['bordeaux', 'bleu', 'vert', 'violet', 'orange', 'gris', 'rouge', 'bleu acier', 'marron'], 2:['très claire', 'claire', 'mate', 'brune', 'foncée'], 3:['brun foncé', 'châtain', 'roux', 'blond', 'noir', 'gris'], 5:['', 'rouge', 'jaune', 'blanche', 'verte'] };
  let dlg = null, essai = null;
  function ouvrir(depart) {
    essai = [...depart];
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.id = 'perso'; dlg.setAttribute('aria-labelledby', 'persoT');
      dlg.innerHTML = `<div class="persoVue"><canvas width="${L}" height="${H}" role="img" aria-label="Aperçu de votre personnage"></canvas><button type="button" class="mini" data-hasard>Au hasard</button></div><form method="dialog"><h2 id="persoT">Votre personnage</h2>${RANGS.map(([titre, k, vals]) => `<fieldset><legend>${titre}</legend>${vals.map((v, i) => { const c = String(v).startsWith('#'); return `<label class="${c ? 'pastille' : 'choix'}"${c ? ` style="--c:${v}" title="${NOMS_COULEURS[k][i]}"` : ''}><input type="radio" name="t${k}" value="${i}"${c ? ` aria-label="${NOMS_COULEURS[k][i]}"` : ''}><span>${c ? '' : v}</span></label>`; }).join('')}</fieldset>`).join('')}<div class="persoFin"><button class="btn" value="ok">C’est moi</button><button class="mini" value="">Annuler</button></div></form>`;
      document.body.append(dlg); const toile = dlg.querySelector('canvas');
      dlg.maj = () => { essai.forEach((v, k) => { const r = dlg.querySelector(`input[name=t${k}][value="${v}"]`); if (r) r.checked = true; }); dessiner(toile, essai); };
      dlg.addEventListener('change', (e) => { essai[+e.target.name.slice(1)] = +e.target.value; dlg.maj(); });
      dlg.querySelector('[data-hasard]').addEventListener('click', () => { essai = TRAITS.map((n) => Math.floor(Math.random() * n)); dlg.maj(); });
      dlg.addEventListener('keydown', (e) => e.stopPropagation());
      dlg.addEventListener('close', () => { if (dlg.returnValue !== 'ok') return; choisi = [...essai]; try { localStorage.setItem(CLE, JSON.stringify(choisi)); } catch { /* navigation privée */ } change(choisi); });
    }
    dlg.returnValue = ''; dlg.showModal(); dlg.maj();
  }
  return { options, depuis, valide, ouvrir, get choisi() { return choisi; } };
}
