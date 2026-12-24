// Gestes des visiteurs : poses animées et roue de choix (touche G, ou bouton sur téléphone).
import * as THREE from 'three';

// bras : [épaule x, épaule z, coude], gauche puis droit (voir GESTES dans vie.js) ; corps(p, t, k) ajoute le reste ; k = poids 0..1
export const GESTES = {
  salut:{ nom:'Saluer', emoji:'👋', d:2.6, bras:t => [[-.03, -.08, .2], [-.95, .55 + Math.sin(t * 9) * .22, 2 + Math.sin(t * 9 + .5) * .1]], humeur:'joie' },
  bravo:{ nom:'Applaudir', emoji:'👏', d:3, bras:t => { const k = .10 + Math.abs(Math.sin(t * 10)) * .20; return [[-.78, .42 - k, 1.12], [-.78, k - .42, 1.12]]; }, humeur:'joie' },
  danse:{ nom:'Danser', emoji:'💃', d:7, humeur:'joie', bras:t => { const s = Math.sin(t * 7); return [[-1.35 - s * .55, -.42, 1.15 + s * .3], [-1.35 + s * .55, .42, 1.15 - s * .3]]; },
    corps(p, t, k) { const s = Math.sin(t * 7), c = Math.abs(Math.cos(t * 7)); p.body.position.y += (c * .045 - .035) * k; p.body.position.x += s * .05 * k; p.body.rotation.y += Math.sin(t * 3.5) * .45 * k; p.body.rotation.z -= s * .06 * k;
      p.legs.forEach((l, i) => { const h = Math.max(0, i ? s : -s); l.rotation.x -= h * .45 * k; l.userData.knee.rotation.x += h * .85 * k; }); } },
  coeur:{ nom:'Envoyer un cœur', emoji:'❤️', d:2.6, bras:t => { const k = Math.sin(t * 5) * .04; return [[-.60 + k, .62, 1.62], [-.60 + k, -.62, 1.62]]; }, humeur:'joie', corps(p, t, k) { p.head.rotation.z += .14 * k; } },
  rire:{ nom:'Rire', emoji:'😄', d:2.8, bras:t => { const s = Math.sin(t * 16) * .04; return [[-.36 + s, .34, 1.42], [-.40 - s, -.34, 1.46]]; }, humeur:'joie', corps(p, t, k) { incliner(p, (-.10 + Math.sin(t * 16) * .025) * k); p.head.rotation.x -= .16 * k; } },
  pouce:{ nom:'Pouce levé', emoji:'👍', d:2.4, bras:t => [[-.03, -.08, .2], [-1.02 + Math.sin(t * 6) * .04, .06, .85]], humeur:'joie' },
  montre:{ nom:'Montrer du doigt', emoji:'👉', d:2.8, bras:() => [[-.04, -.08, .2], [-1.42, .14, .10]] },
  reverence:{ nom:'Faire une révérence', emoji:'🎩', d:2.6, bras:() => [[.35, -.45, .3], [-.62, -.45, 1.65]], corps(p, t, k) { incliner(p, .62 * k); p.head.rotation.x += .25 * k; } },
};
export const NOMS = Object.keys(GESTES);

/** Penche le buste sans décoller les pieds : le corps tourne autour du bassin, les jambes restent droites. */
function incliner(p, a) {
  const h = p.hipY || .82; p.body.rotation.x += a; p.body.position.z = -Math.sin(a) * h; p.body.position.y += (1 - Math.cos(a)) * h; p.legs.forEach(l => { l.rotation.x -= a; });
}
const mix = (a, b, k) => a + (b - a) * k;
/** Joue le geste par-dessus la pose du moment. `t` : secondes depuis le début. Renvoie false quand il est terminé. */
export function jouer(p, nom, t, assis = false) {
  const G = GESTES[nom]; if (!G || t > G.d) { p.body.position.z = 0; return false; }
  const u = Math.max(0, Math.min(1, t / .28, (G.d - t) / .4)), k = u * u * (3 - 2 * u), B = G.bras(t);
  p.body.position.z = 0; p.arms.forEach((a, i) => { a.rotation.x = mix(a.rotation.x, B[i][0], k); a.rotation.z = mix((i ? 1 : -1) * .08, B[i][1], k); if (a.userData.fore) a.userData.pli = mix(a.userData.pli ?? .2, B[i][2], k); });
  if (G.corps && !assis) G.corps(p, t, k); return true;
}

/* ---------- Émoji qui monte au-dessus de la tête ---------- */
const planches = new Map();
function texture(emoji) {
  if (planches.has(emoji)) return planches.get(emoji);
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = '92px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(emoji, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; planches.set(emoji, t); return t;
}
export function creerEmoji(parent) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent:true, depthWrite:false })); s.visible = false; s.renderOrder = 21; parent.add(s); let t = 9;
  return {
    lancer(nom) { s.material.map = texture(GESTES[nom].emoji); s.material.needsUpdate = true; t = 0; },
    maj(dt) { if (t > 2) { s.visible = false; return; } t += dt; const k = Math.min(1, t / .22); s.visible = true; s.position.set(Math.sin(t * 3) * .04, 2.42 + t * .16, 0); s.scale.setScalar(.44 * k * (1 + Math.max(0, .22 - t) * 1.2)); s.material.opacity = Math.min(1, (2 - t) * 2); },
    finir() { s.material.dispose(); s.removeFromParent(); },
  };
}

/* ---------- Roue de choix ---------- */
/** Touche G : maintenir, viser avec la souris, relâcher. Ou un appui bref, puis un chiffre ou un clic. */
export function creerRoue({ peutOuvrir, choisir, tactile }) {
  const el = document.createElement('div'); el.id = 'roue'; el.className = 'hidden'; el.setAttribute('role', 'menu'); el.setAttribute('aria-label', 'Gestes');
  el.innerHTML = NOMS.map((n, i) => { const a = i / NOMS.length * Math.PI * 2; return `<button type="button" role="menuitem" data-i="${i}" aria-label="${GESTES[n].nom}" style="--x:${Math.sin(a).toFixed(4)};--y:${(-Math.cos(a)).toFixed(4)}"><span aria-hidden="true">${GESTES[n].emoji}</span><kbd>${i + 1}</kbd></button>`; }).join('') + '<p id="roueNom">Choisir un geste</p>';
  document.body.append(el); const bs = [...el.querySelectorAll('button')], nom = el.querySelector('p');
  let ouverte = false, vise = -1, vx = 0, vy = 0, tenue = false;
  const viser = (i) => { vise = i; bs.forEach((b, k) => b.classList.toggle('on', k === i)); nom.textContent = i < 0 ? 'Choisir un geste' : GESTES[NOMS[i]].nom; };
  const ouvrir = () => { if (ouverte || !peutOuvrir()) return false; ouverte = true; vx = vy = 0; viser(-1); el.classList.remove('hidden'); return true; };
  const fermer = () => { ouverte = tenue = false; el.classList.add('hidden'); };
  const valider = (i) => { fermer(); if (i >= 0) choisir(NOMS[i]); };
  bs.forEach((b, i) => { b.addEventListener('click', () => valider(i)); b.addEventListener('pointerenter', () => viser(i)); b.addEventListener('focus', () => viser(i)); });
  const saisie = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyG' && !e.ctrlKey && !e.metaKey && !saisie()) { if (e.repeat) return; if (ouverte) { fermer(); return; } if (ouvrir()) { tenue = true; e.stopPropagation(); } return; }
    if (!ouverte) return;
    const n = /^(?:Digit|Numpad)([1-8])$/.exec(e.code); if (n) { valider(n[1] - 1); e.preventDefault(); e.stopPropagation(); }
    else if (e.code === 'Escape') { fermer(); e.preventDefault(); e.stopPropagation(); }
    else if (!/^(Key[WASD]|Arrow|Shift)/.test(e.code)) fermer();   // une autre touche ouvre autre chose (carnet, plan, panier…) : la roue lui laisse la place
  }, true);
  addEventListener('keyup', (e) => { if (e.code !== 'KeyG' || !ouverte || !tenue) return; tenue = false; if (vise >= 0) valider(vise); }, true);   // rien de visé : la roue reste ouverte, on choisit au clic ou au chiffre
  addEventListener('mousemove', (e) => {   // souris capturée par le jeu : ses mouvements désignent un secteur au lieu de tourner la caméra
    if (!ouverte || !document.pointerLockElement) return; e.stopPropagation(); vx += e.movementX; vy += e.movementY; const l = Math.hypot(vx, vy); if (l > 90) { vx *= 90 / l; vy *= 90 / l; }
    if (l > 26) viser(Math.round(((Math.atan2(vx, -vy) / (Math.PI * 2) + 1) % 1) * NOMS.length) % NOMS.length);
  }, true);
  addEventListener('mousedown', (e) => { if (ouverte && document.pointerLockElement) { e.stopPropagation(); valider(vise); } else if (ouverte && !el.contains(e.target)) fermer(); }, true);
  if (tactile) {
    const b = document.createElement('button'); b.id = 'tGeste'; b.className = 'tSmall'; b.setAttribute('aria-label', 'Gestes'); b.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5v.5M15 9.5v.5"/></svg>';
    b.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); ouverte ? fermer() : ouvrir(); }, { passive:false }); document.getElementById('touchUi').append(b);
  }
  return { ouvrir, fermer, get ouverte() { return ouverte; } };
}
