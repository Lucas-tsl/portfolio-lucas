// Les autres visiteurs : déplacement fluide, marche, regard, gestes et produit tenu en main.
// Les positions arrivent dix fois par seconde : on les affiche avec 0,16 s de retard, en glissant de l'une à l'autre.
import * as THREE from 'three';
import { poseMarche, poseRepos, poseBras, fondre, regarder, humeur } from './vie.js';
import { jouer, creerEmoji, GESTES } from './gestes.js';

const RETARD = 160, TELEPORT = 5, FOULEE = 1.8 / Math.PI, AMP = .42;
const LOIN = 26, NETS = 8;                              // au-delà de LOIN, ou après les NETS plus proches : une pose sur trois
const tour = (a) => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, k) => a + (b - a) * k;

/** Repos, marche ou course : la foulée s'allonge avec la vitesse, les pieds ne patinent pas, et l'arrêt se fait en douceur.
 *  `t` : horloge du repos ; `i` : décalage propre à chacun. Renvoie la phase suivante. */
export function avancer(p, ph, vitesse, dt, t, i = 0) {
  const amp = Math.min(1.75, .7 + vitesse * .19), pas = FOULEE * Math.sin(AMP * amp), k = p.allure = mix(p.allure ?? 0, vitesse > .25 ? 1 : 0, 1 - Math.exp(-dt * 9));
  ph += Math.min(17, vitesse / pas) * dt; if (vitesse > .25) p.amp = amp;
  const repos = () => { poseRepos(p, t, i); poseBras(p, t, i); }, marche = () => poseMarche(p, ph, p.amp ?? amp);
  if (k < .02) repos(); else if (k > .98) marche(); else fondre(p, k, repos, marche); return ph;
}

export function creerVisiteurs({ net, scene, person, apparence, sitPose, nameTex, blob, ondes, interactables, oublier, masque, joueur, produit, hash }) {
  const file = []; let image = 0, prochain = 0, avant = 0;
  const v = new THREE.Vector3(), qa = new THREE.Quaternion();

  function ajouter(m) {
    if (m.id === net.id || net.players.has(m.id)) return;
    const racine = new THREE.Group(), { t, a } = nameTex(m.name), lab = new THREE.Sprite(new THREE.SpriteMaterial({ map:t, transparent:true, depthWrite:false }));
    lab.scale.set(.3 * a, .3, 1); lab.position.y = 2.15; lab.renderOrder = 19; racine.add(lab); blob(racine, 0, 0, .7, .7, 0, .35);
    racine.userData = { kind:'remote', name:m.name, id:m.id }; racine.position.set(m.x, m.gy || 0, m.z); racine.visible = !masque(m.name); scene.add(racine); interactables.push(racine);
    const p = { id:m.id, name:m.name, racine, lab, av:null, waves:ondes(racine), emoji:creerEmoji(racine), a:apparence.valide(m.a) ? m.a : apparence.depuis(hash(m.name) % 97), r:m.r || null, voice:!!m.voice, abs:!!m.abs,
      talk:0, pc:null, x:m.x, z:m.z, tx:m.x, tz:m.z, gy:m.gy || 0, yaw:m.yaw || 0, seat:m.seat, vit:0, ph:Math.random() * 6, pop:0, tenu:null, bras:0, geste:null, gt:0, suite:[] };
    net.players.set(m.id, p); file.push(p);
  }
  // Fabriquer un personnage prend quelques millisecondes : un seul à la fois, pour ne jamais faire sauter l'image
  function habiller(p) {
    if (p.av) { p.av.root.removeFromParent(); oublier(p.av); p.tenu = null; }
    p.av = person(apparence.options(p.a)); p.racine.add(p.av.root); if (p.r) tenir(p);
  }
  function retirer(id) {
    const p = net.players.get(id); if (!p) return; net.players.delete(id);
    const i = interactables.indexOf(p.racine); if (i >= 0) interactables.splice(i, 1); const j = file.indexOf(p); if (j >= 0) file.splice(j, 1);
    scene.remove(p.racine); p.lab.material.map.dispose(); p.lab.material.dispose(); p.emoji.finir(); if (p.av) { p.av.root.removeFromParent(); oublier(p.av); }
  }

  /** `t` : heure du serveur (ms) si elle est connue, sinon l'heure d'arrivée. */
  function situer(id, x, z, gy, yaw, seat, t) {
    const p = net.players.get(id); if (!p) return; const ici = performance.now();
    if (t !== undefined) { const e = ici - t; net.ecart = net.ecart === undefined || e < net.ecart ? e : net.ecart + (e - net.ecart) * .02; t += net.ecart; } else t = ici;   // écart entre les deux horloges : on retient le trajet le plus rapide
    const S = p.suite, d = S.at(-1) || { x:p.x, z:p.z, gy:p.gy, yaw:p.yaw, t:-1e9 };
    if (t - d.t > 260) S.push({ ...d, t:t - 110 });                // il était immobile : le mouvement commence maintenant
    S.push({ x, z, gy, yaw, t }); if (S.length > 40) S.splice(0, S.length - 40);
    p.tx = x; p.tz = z; p.seat = seat;
  }
  function placer(p, t) {
    const S = p.suite; while (S.length > 1 && S[1].t <= t) S.shift(); if (!S.length) return; const a = S[0], b = S[1];
    if (!b || t <= a.t) { if (t >= a.t) { p.x = a.x; p.z = a.z; p.gy = a.gy; p.yaw = a.yaw; } return; }
    if (Math.hypot(b.x - a.x, b.z - a.z) > TELEPORT) { p.x = b.x; p.z = b.z; p.gy = b.gy; p.yaw = b.yaw; p.pop = 0; S.shift(); return; }
    const k = (t - a.t) / (b.t - a.t); p.x = mix(a.x, b.x, k); p.z = mix(a.z, b.z, k); p.gy = mix(a.gy, b.gy, k); p.yaw = a.yaw + tour(b.yaw - a.yaw) * k;
  }

  /* ---------- Produit en main ---------- */
  function tenir(p) {
    if (p.tenu) { p.tenu.removeFromParent(); p.tenu = null; }
    const main = p.av?.arms[1].userData.main, q = p.r && produit.trouver(p.r); if (!main || !q) return;
    const o = produit.fabriquer(q.product, q.brand), t = produit.taille(q.product, q.brand), g = new THREE.Group(); o.scale.setScalar(Math.min(1, .24 / Math.max(t.x, t.y, t.z))); g.add(o); g.position.set(0, -.05, .045); main.add(g); p.tenu = g;
  }
  const montrer = (id, r) => { const p = net.players.get(id); if (!p) return; p.r = r; tenir(p); };
  const produitDe = (id) => { const p = net.players.get(id); return p && p.r ? produit.trouver(p.r) : null; };

  function geste(id, nom) { const p = net.players.get(id); if (!p || !GESTES[nom]) return null; p.geste = nom; p.gt = 0; p.emoji.lancer(nom); if (p.av && GESTES[nom].humeur) humeur(p.av, GESTES[nom].humeur, GESTES[nom].d); return p; }
  function relooker(id, a) { const p = net.players.get(id); if (!p || !apparence.valide(a)) return; p.a = a; if (!file.includes(p)) file.push(p); }

  function animer(p, dt, d, J) {
    const A = p.av; if (p.seat) { A.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * .08; }); sitPose(A, .5); }
    else { A.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * .08; }); p.ph = avancer(A, p.ph, p.vit, dt, performance.now() / 1000, +p.id % 9 || 0); }
    p.bras = mix(p.bras, p.tenu && !p.geste ? 1 : 0, 1 - Math.exp(-dt * 6));
    if (p.bras > .01) { const a = A.arms[1]; a.rotation.x = mix(a.rotation.x, -.46, p.bras); a.rotation.z = mix(a.rotation.z, .18, p.bras); a.userData.pli = mix(a.userData.pli ?? .2, 1.15, p.bras); }
    regarder(A, dt, p.tenu && !p.geste ? null : d < 5 ? v.set(J.x, J.y - .05, J.z) : null, { baisse:p.tenu ? .22 : p.abs ? .3 : 0 });
    if (p.geste) { p.gt += dt; if (!jouer(A, p.geste, p.gt, !!p.seat)) p.geste = null; }
    if (p.tenu) { const a = A.arms[1], f = a.userData.fore; qa.copy(a.quaternion).multiply(f.quaternion).invert(); p.tenu.quaternion.copy(qa); p.tenu.visible = p.bras > .3; }   // le produit reste droit
    if (p.talk > .12) A.talk = .2;
  }

  function maj(dt) {
    image++; const ici = performance.now(), J = joueur(), reel = Math.min(2, Math.max(1e-3, (ici - avant) / 1000)); avant = ici;   // le temps du jeu est plafonné sur une machine lente, pas celui des déplacements reçus
    if (file.length && ici > prochain) { prochain = ici + 90; let k = 0; file.forEach((p, i) => { if (Math.hypot(p.x - J.x, p.z - J.z) < Math.hypot(file[k].x - J.x, file[k].z - J.z)) k = i; }); habiller(file.splice(k, 1)[0]); }   // le plus proche d'abord
    let rang = 0; const D = [...net.players.values()]; D.forEach((p) => { p.d = Math.hypot(p.x - J.x, p.z - J.z); }); D.sort((a, b) => a.d - b.d);
    for (const p of D) {
      const ox = p.x, oz = p.z; placer(p, ici - RETARD); const pas = Math.hypot(p.x - ox, p.z - oz);
      p.vit = mix(p.vit, pas > 1 ? 0 : pas / reel, 1 - Math.exp(-dt * 12));
      p.racine.position.set(p.x, p.gy, p.z); p.racine.rotation.y = p.yaw + Math.PI; p.emoji.maj(dt);
      p.pop = Math.min(1, p.pop + dt * 3.2); const u = 1 - p.pop; p.racine.scale.setScalar(p.pop < 1 ? Math.max(.01, 1 - u * u * u) : 1);
      p.racine.visible = !masque(p.name) && p.d > .5;       // on se traverse : à moins de 50 cm, on ne voit pas l'intérieur d'une tête
      p.lab.visible = p.d < 32; p.lab.material.opacity = Math.min(1, (32 - p.d) / 8) * (p.abs ? .5 : 1);
      p.cumul = (p.cumul || 0) + dt; if (!p.av || !p.racine.visible) continue;
      if ((rang++ < NETS && p.d < LOIN) || (image + rang) % 3 === 0) { animer(p, Math.min(.2, p.cumul), p.d, J); p.cumul = 0; }
    }
  }
  return { ajouter, retirer, situer, montrer, produitDe, geste, relooker, maj, get attente() { return file.length; } };
}
