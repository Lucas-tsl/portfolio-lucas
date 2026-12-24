// Chorégraphies des deux mains en vue 1re personne : prendre et reposer un produit, roue de gestes, petits gestes d'attente.
// Positions en mètres devant l'œil, écrites comme pour la main droite ; la main gauche (js/main-joueur.js) les joue en miroir.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), R = (x, y, z, o) => new THREE.Euler(x, y, z, o);
const repete = (n, f) => Array.from({ length:n }, (_, i) => f(i)).flat();
const APPLAUDIR = R(.62, .16, -1.30), DRESSEE = z => R(1.35, .1, z);

// chaque geste donne les étapes de la main droite, puis de la gauche (null : elle continue sa vie)
const GESTES = {
  salut:() => [[{ d:.28, p:V(.17, -.06, -.46), r:DRESSEE(-.05), pose:'salut', vit:11, arc:.02 }, ...[.22, -.24, .22, -.18].map(z => ({ d:.15, p:V(.17 + z * .06, -.06, -.46), r:DRESSEE(z) })), { d:.1, p:V(.17, -.06, -.46), r:DRESSEE(0) }], null],
  montre:() => [[{ d:.2, p:V(.12, -.12, -.48), r:R(.16, .22, -.55), pose:'index', vit:14 }, { d:.22 }], null],
  bravo:() => { const main = () => [{ d:.26, p:V(.13, -.13, -.42), r:APPLAUDIR, pose:'plate', vit:13, arc:.02 }, ...repete(8, () => [{ d:.09, p:V(.036, -.115, -.43), r:APPLAUDIR }, { d:.12, p:V(.105, -.125, -.42), r:APPLAUDIR }])]; return [main(), main()]; },
  pouce:() => [[{ d:.26, p:V(.13, -.10, -.44), r:R(.10, .55, -1.42), pose:'pouce', vit:13, arc:.02 }, { d:.16, p:V(.13, -.085, -.47), r:R(.16, .55, -1.42) }, { d:.16, p:V(.13, -.10, -.45), r:R(.10, .55, -1.42) }, { d:1.1 }], null],
  coeur:() => { const r = R(1.30, 1.18, 0, 'YXZ'), main = () => [{ d:.36, p:V(.075, -.12, -.44), r, pose:'coeur', vit:11, arc:.02 }, { d:.22, p:V(.075, -.105, -.46), r }, { d:.22, p:V(.075, -.12, -.44), r }, { d:.22, p:V(.075, -.105, -.46), r }, { d:.6 }]; return [main(), main()]; },
  danse:() => { const haut = { p:V(.19, -.10, -.42), r:R(.75, .25, -.95) }, bas = { p:V(.21, -.23, -.42), r:R(.25, .25, -.95) }, main = k => [{ d:.24, ...(k ? haut : bas), pose:'course', vit:11 }, ...repete(6, () => [{ d:.45, ...(k ? bas : haut) }, { d:.45, ...(k ? haut : bas) }])]; return [main(1), main(0)]; },
  rire:() => { const main = () => [{ d:.3, p:V(.10, -.185, -.38), r:R(.15, 1.0, -.95), pose:'paume', vit:10 }, ...repete(9, () => [{ d:.1, p:V(.10, -.170, -.38) }, { d:.1, p:V(.10, -.188, -.38) }])]; return [main(), main()]; },
  reverence:() => [[{ d:.5, p:V(.02, -.19, -.38), r:R(.10, 1.25, -.60), pose:'plate', vit:9, arc:.05 }, { d:1.2 }, { d:.4, p:V(.20, -.22, -.42), r:R(.3, .4, -.5) }], [{ d:.5, p:V(.30, -.16, -.40), r:R(.25, -.35, -2.4), pose:'paume', vit:9 }, { d:1.2 }]],
};
// quand on ne bouge plus : de temps en temps, un geste discret
const ATTENTE = {
  etirer:() => { const main = z => [{ d:.7, p:V(.16, -.17, -.42), r:R(.55, .25, z), pose:'repos', vit:6 }, { d:.6, pose:'plate', vit:7, r:R(.62, .2, z + .25) }, { d:.5, pose:'poing', vit:7 }, { d:.6, pose:'paume', vit:6 }, { d:.3 }]; return [main(-.4), main(-.5)]; },
  frotter:() => { const main = k => [{ d:.6, p:V(.036, -.165, -.38), r:R(.55, .10, -1.38), pose:'plate', vit:8 }, ...repete(6, i => [{ d:.17, p:V(.036, -.165, -.38 + (i + k) % 2 * .035) }, { d:.05 }])]; return [main(0), main(1)]; },
  poignet:() => [[{ d:.7, p:V(.15, -.18, -.41), r:R(.35, .75, -.35), pose:'paume', vit:6 }, { d:.8, r:R(.25, .75, -1.9) }, { d:.6, r:R(.35, .7, -.5), pose:'repos', vit:6 }], null],
};

export function creerGestesMains(mains, { froid = () => false } = {}) {
  const { droite, gauche } = mains, reduit = matchMedia('(prefers-reduced-motion: reduce)').matches; let suivant = 9, attente = false;
  const lancer = ([d, g]) => { attente = false; if (d) droite.geste(d); if (g) gauche.geste(g); };
  const PRES = V(.085, -.055, -.40), TENIR = R(.10, .50, -1.36);
  // devant les yeux : un petit produit se montre de trois quarts, une grande boîte se tient droite, entre les deux mains
  const presente = large => large ? { p:V(large * .5 + .024, -.085, -.37), r:R(-.02, .06, -1.56) } : { p:PRES, r:TENIR };
  // la main gauche soutient le produit : paume vers le haut par-dessous, ou posée contre le côté d'une grande boîte
  const soutien = large => large ? { p:V(large * .5 + .030, -.088, -.37), r:R(-.02, .06, -1.56), pose:'paume', vit:10 } : { p:V(.045, -.165, -.39), r:R(.42, .62, -2.55), pose:'paume', vit:10 };
  return {
    jouer(nom) { if (!GESTES[nom] || droite.occupe() && !attente) return; lancer(GESTES[nom]()); },
    /** Le bras se tend, les doigts se referment, puis la main gauche vient soutenir le produit devant les yeux. */
    prendre(but, { saisir, large = 0, fin }) {
      attente = false; const pre = but.clone(); pre.x += .085; pre.y -= .03; pre.z += .12; but.x += .045; but.y -= .012; but.z += .075;
      droite.geste([
        { d:.24, p:pre, r:R(.06, .42, -1.05), pose:'ouverte', vit:14, arc:.02 },
        { d:.13, p:but, r:R(.05, .34, -1.30), fini:saisir },
        { d:.10, p:but },
        { d:.32, ...presente(large), arc:.02 },
        { d:.16 },
      ], fin);
      const s = soutien(large), loin = s.p.clone(); loin.x += .07; loin.y -= .05;
      gauche.geste([{ d:.40, p:loin, r:s.r, pose:'ouverte', vit:9 }, { d:.33, ...s, arc:.015 }, { d:.30 }]);
    },
    /** Geste inverse, en quittant la fiche. */
    reposer({ vider, large = 0 }) {
      attente = false; mains.etat.vis = 1; droite.pose('prise', 20); const s = soutien(large), loin = s.p.clone(); loin.x += .09; loin.y -= .08;
      droite.geste([{ d:.01, ...presente(large) }, { d:.30, p:V(.06, -.04, -.54), r:R(.05, .34, -1.30), arc:.02, fini:() => { vider(); droite.pose('ouverte', 13); } }, { d:.12, p:V(.09, -.09, -.46) }]);
      gauche.geste([{ d:.01, ...s }, { d:.10 }, { d:.28, p:loin, r:R(.36, .45, -.9), pose:'repos', vit:9 }]);
    },
    maj() {
      if (attente && !mains.occupe()) attente = false;
      if (attente && !mains.etat.calme) { mains.lacher(); attente = false; }   // le visiteur repart : les mains suivent aussitôt
      if (!mains.etat.calme) suivant = 7 + Math.random() * 6;
      else if (!reduit && mains.etat.calme > suivant && !mains.occupe()) { const N = Object.keys(ATTENTE).filter(n => n !== 'frotter'); lancer(ATTENTE[froid() && Math.random() < .6 ? 'frotter' : N[Math.floor(Math.random() * N.length)]]()); attente = true; suivant = mains.etat.calme + 14 + Math.random() * 14; }
    },
    attendre(nom) { lancer(ATTENTE[nom]()); attente = true; },
  };
}
