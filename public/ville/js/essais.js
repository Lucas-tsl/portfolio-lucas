// Essayer en direct ce que contient un coffret ou une palette : on choisit un article, il sort sur le plateau, on l'ouvre,
// son échantillon se pose à côté, et le maquillage s'essaie sur soi dans le miroir. La liste des articles est faite dans articles.js.
import * as THREE from 'three';
import { articlesDe, pourMiroir } from './articles.js';

const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
// hauteur du joint entre le corps et le capuchon des petits modèles de coffrets.js, en mètres
const JOINT = { gloss:([, , h = .084]) => h * .6 + .002, huile:() => .050, mascara:([, , h = .112]) => h * .54, feutre:() => .0672, vernis:() => .0350, recharge:() => .0512, fiole:() => .0365, baume:() => .0165 };

export function creerEssais({ ins, hote, astuce, donnees, trouver, mesh, geo, mat, coffrets, soins, presentoir, monter, vider, dessinerActions, cadrer, basculer, miroir, vaporiser, mesurer }) {
  let haut = 0, p = null, brand = null, liste = { articles:[] }, choisi = null, teinte = 0;
  const boite = document.createElement('div'); boite.id = 'insEssai'; boite.className = 'hidden'; hote.append(boite); ['pointerdown', 'wheel'].forEach(n => boite.addEventListener(n, e => e.stopPropagation()));

  /* ---------- l'article sorti du coffret ---------- */
  const tige = (q, h, r, y) => mesh(geo('cyl', r, r, h, 12), mat('#f4f1ee', { roughness:.35 }), 0, y - h / 2, 0, q);
  const APPLICATEUR = {   // sous le capuchon, vu dès qu'on l'enlève
    gloss(q, c) { tige(q, .030, .0011, 0); const o = mesh(geo('cap', .0019, .008, 4, 10), mat(c, { roughness:.3 }), 0, -.034, 0, q); o.scale.z = .6; },
    huile(q, c) { tige(q, .026, .0012, 0); const o = mesh(geo('cap', .0022, .008, 4, 10), mat(c, { roughness:.25 }), 0, -.030, 0, q); o.scale.z = .6; },
    mascara(q) { const m = mat('#17151a', { roughness:.8 }); mesh(geo('cyl', .0011, .0011, .018, 10), m, 0, -.009, 0, q); for (let i = 0; i < 12; i++) mesh(geo('cyl', .0036, .0031, .0010, 14), m, 0, -.0195 - i * .0021, 0, q).rotation.z = (i % 2 - .5) * .3; mesh(geo('cyl', .0010, .0010, .026, 8), m, 0, -.031, 0, q); },
    vernis(q, c) { tige(q, .016, .0009, 0); mesh(geo('box', .0036, .012, .0016), mat(c, { roughness:.2 }), 0, -.0205, 0, q); },
  };
  function sortir(a) {   // le modèle du coffret, seul ; son capuchon devient une pièce qui s'enlève
    const pose = coffrets().aPlat(a.item, brand, p); if (pose) { pose.userData.aPlat = true; return pose; }
    const [t, ...args] = a.item, g = coffrets().OBJETS[t](args, 64, true, brand, p), y = JOINT[t] && JOINT[t](args);
    if (t === 'tube') return retourner(g);
    if (y) {
      const cap = new THREE.Group(), b = new THREE.Box3(); cap.position.y = y; [...g.children].forEach(o => { b.setFromObject(o); if (b.min.y > y - .0012) { o.position.y -= y; cap.add(o); } }); g.add(cap);
      if (APPLICATEUR[t]) APPLICATEUR[t](cap, a.teintes[0] ? a.teintes[0].hex : '#17151a');
      if (t === 'feutre') mesh(geo('cone', .0017, .010, 14), mat('#17151a', { roughness:.5 }), 0, .0722, 0, g);
      if (t === 'recharge') mesh(geo('cyl', .0052, .0056, .009, 20), mat('#e8e4da', { metalness:.7, roughness:.25 }), 0, .056, 0, g);
      g.userData.parts = { type:'cap', obj:cap, lift:APPLICATEUR[t] ? .050 : .036, aside:.026, ...(t === 'recharge' && { action:'spray', actionLabel:'Vaporiser', emit:new THREE.Vector3(0, .062, .004) }) };
    }
    return g;
  }
  function retourner(g) {   // tube posé sur son capuchon : il se soulève pour l'ouvrir
    const cap = g.children[0], q = new THREE.Group(); g.add(q); q.add(cap); g.userData.parts = { type:'cap', obj:q, lift:-.024, aside:.030 }; return g;
  }

  /* ---------- l'échantillon ---------- */
  function echantillon(a, t) {
    const S = soins(), c = a.teintes[t];
    if (a.essai === 'produit') return undefined;   // celui du produit lui-même
    if (a.essai === 'parfum') return S.mouillette({ name:a.nom, color:c && c.hex });
    if (a.essai === 'mousse') return S.mousse();
    if (a.essai === 'ongles') return S.ongles(c.hex, c.paillete);
    if (a.essai === 'cils') return S.trait(a.type === 'mascara' && /pailleté/i.test(a.nom) ? c.hex : '#17151a', .0012);
    if (!c) return null; if (a.poses[0].zone === 'liner') return S.trait(c.hex, .0015);
    return S.traits([c.hex], a.poses[0].zone !== 'levres', c.paillete);
  }
  function poserEchantillon(a, t) { const e = echantillon(a, t), b = mesurer(); if (e && b) presentoir.ajouterDemo(e, b.min.x - e.userData.w / 2 - .006, b.min.y, Math.max(0, b.max.z * .4), ins.prodG); }

  /* ---------- choix ---------- */
  const enGeste = () => ins.busy && ins.isOpen;   // une dose tombe ou un capuchon se referme : on laisse finir
  function choisir(i, t = 0) {
    const a = liste.articles[i]; if (!a || enGeste()) return false; const meme = choisi === a; choisi = a; teinte = t;
    if (liste.palette || meme) poserEchantillon(a, t);
    else { vider(); const g = a.produit ? null : sortir(a); monter(a.produit || p, brand, { seul:true, g, demo:echantillon(a, t) }); if (g && g.userData.aPlat) { ins.rx = .62; ins.ry = -.3; }   // une poudre se regarde d'au-dessus
      const o = ins.obj; if (ins.parts && ins.parts.type !== 'compact') setTimeout(() => { if (ins.obj === o && !ins.isOpen && !ins.busy) basculer(true); }, 450); }
    dessinerActions(); dessiner(); return true;
  }
  function rendre() { if (enGeste()) return; choisi = null; teinte = 0; vider(); monter(p, brand); dessinerActions(); dessiner(); const b = boite.querySelector('button'); if (b) b.focus({ preventScroll:true }); }
  const surSoi = () => { const L = liste.articles.filter(a => a.poses.length), a = choisi || L[0]; if (a && a.poses.length) miroir(pourMiroir(p, liste, a, a === choisi ? teinte : 0)); };

  /* ---------- la barre ---------- */
  function dessiner() {
    const L = liste.articles; boite.classList.toggle('hidden', !L.length); boite.classList.toggle('choisi', !!choisi); if (!L.length) { boite.innerHTML = ''; ajuster(); return; }
    const T = choisi && choisi.teintes.length > 1 ? choisi.teintes : [], x = boite.querySelector('.esArt') ? boite.querySelector('.esArt').scrollLeft : 0, foc = boite.contains(document.activeElement) ? [document.activeElement.dataset.a, document.activeElement.dataset.t] : null;
    const points = a => a.teintes.length && /visage|ongles/.test(a.essai) ? `<span class="esPts" aria-hidden="true">${a.teintes.slice(0, 6).map(c => `<i style="background:${c.hex}"></i>`).join('')}</span>` : '';
    boite.innerHTML = `${L.length > 1 ? `<div class="esArt" role="group" aria-label="${liste.palette ? 'Tester une poudre' : 'Tester un produit du coffret'}">${choisi && !liste.palette ? '<button type="button" data-retour>‹ Coffret</button>' : ''}${L.map((a, i) => `<button type="button" data-a="${i}" aria-pressed="${a === choisi}">${points(a)}${esc(a.nom)}</button>`).join('')}</div>` : ''}
      ${T.length ? `<div class="esTeintes${T.length > 12 ? ' serre' : ''}" role="group" aria-label="Teintes de ${esc(choisi.nom)}">${T.map((c, k) => `<button type="button" data-t="${k}" class="${c.paillete ? 'pail' : ''}" style="--c:${c.hex}" aria-pressed="${k === teinte}" aria-label="${esc(c.nom)}" title="${esc(c.nom)}"></button>`).join('')}<output>${esc(T[teinte].nom)}</output></div>` : ''}`;
    const art = boite.querySelector('.esArt'); if (art) { art.scrollLeft = x; const on = art.querySelector('[aria-pressed=true]'); if (on) { const g = on.offsetLeft - art.offsetLeft, d = g + on.offsetWidth; if (g < art.scrollLeft) art.scrollLeft = g - 12; else if (d > art.scrollLeft + art.clientWidth) art.scrollLeft = d - art.clientWidth + 12; } }
    ajuster(); if (foc) { const b = boite.querySelector(foc[1] != null ? `[data-t="${foc[1]}"]` : `[data-a="${foc[0]}"]`); if (b) b.focus({ preventScroll:true }); }
  }
  const ajuster = () => { const h = boite.offsetHeight; if (h !== haut) { haut = h; cadrer(); } };   // le produit remonte pour rester visible au-dessus de la barre
  boite.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('retour' in b.dataset) rendre(); else if (b.dataset.t != null) choisir(liste.articles.indexOf(choisi), +b.dataset.t); else choisir(+b.dataset.a); });

  const bouton = (box, texte, classe, f) => { const b = document.createElement('button'); b.className = 'abtn ' + classe; b.type = 'button'; b.innerHTML = texte; b.addEventListener('click', f); box.append(b); return b; };
  return {
    /** Nouveau produit en main. */
    ouvrir(q, m) {
      p = q; brand = m; liste = articlesDe(q, m, donnees, trouver); choisi = null; teinte = 0; if (liste.palette && liste.articles.length) choisi = liste.articles[0]; dessiner(); if (choisi) poserEchantillon(choisi, 0);
    },
    /** Boutons ajoutés sous le produit, après ceux de l'ouverture. */
    actions(box) {
      if (!liste.articles.length) { astuce.hidden = !(ins.parts && ins.parts.action); return; }
      const espace = !(ins.parts && ins.parts.action), visage = choisi ? choisi.poses.length : liste.articles.some(a => a.poses.length); astuce.hidden = espace && !visage && !(choisi && choisi.essai === 'brume');
      if (choisi && choisi.essai === 'brume') bouton(box, 'Vaporiser <kbd>Espace</kbd>', 'primary', vaporiser);
      if (visage) bouton(box, `Essayer sur moi${espace ? ' <kbd>Espace</kbd>' : ''}`, 'primary', surSoi);
    },
    /** Touche Espace, quand le produit tenu n'a pas de geste à lui. */
    espace() { if (choisi && choisi.essai === 'brume') vaporiser(); else surSoi(); },
    hauteur:() => boite.offsetHeight, choisir, rendre, dansLaBarre:e => boite.contains(e), get etat() { return { articles:liste.articles.map(a => ({ nom:a.nom, essai:a.essai, teintes:a.teintes.length })), choisi:choisi && choisi.nom, teinte }; },
  };
}
