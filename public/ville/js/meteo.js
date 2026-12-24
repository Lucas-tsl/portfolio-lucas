// Chef d'orchestre de l'ambiance : choisit la saison et le temps, passe doucement de l'un à l'autre, et règle neige, ciel, lumière, brume et sons.
// index.html l'appelle à trois endroits : creerMeteo(), avancer() à chaque image, et note() quand la musique joue.
import * as THREE from 'three';
import { TEMPS, saisonDuJour, tempsDuMoment, saisonValide, tempsValide, solVise, voltige, nouvelAn } from './saisons.js';
import { creerManteau } from './manteau.js';
import { creerPrecipitations } from './precipitations.js';
import { creerCiel } from './ciel.js';
import { creerNoel } from './noel.js';
import { creerEmpreintes } from './empreintes.js';

const SPECTACLE = 70;                                    // secondes
const FONDU = 9;                                         // secondes pour passer d'un temps à l'autre
const PART = { low:.16, medium:.6, high:1 };             // quantité de flocons et de gouttes selon la qualité
const doux = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function creerMeteo({ renderer, scene, camera, lumiere, settings, sun, hemi, etoiles, nuages, textureHalo, groupeNoel, hauteurSol, dehors, joueur, passants, brume, AU, annoncer }) {
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches, url = new URLSearchParams(location.search);
  const saisonUrl = saisonValide(url.get('saison')), tempsUrl = tempsValide(url.get('meteo'));
  const saison = () => (saisonUrl !== 'auto' ? saisonUrl : settings.theme !== 'auto' ? settings.theme : saisonDuJour());
  const manteau = creerManteau({ renderer, scene, lumiere }), chutes = creerPrecipitations({ scene, haut:manteau.U.amHaut }), ciel = creerCiel({ scene, camera });
  const noel = creerNoel({ groupe:groupeNoel, scene, textureHalo, reduit }), pas = creerEmpreintes({ scene, hauteurSol, dehors });
  const expo = renderer.toneMappingExposure, e = { couvert:0, pluie:0, vent:0, brume:0, mouille:0, orage:0 }, ton = new THREE.Color(), gris = new THREE.Color(), tmp = new THREE.Color();
  let s = null, temps = null, sol = 0, arc = 0, nuit = 0, nuitVoulue = 0, foudre = 4, show = -1, tir = 0, vuNuit = false, aRelever = 2, silence = 0, tempo2 = 0, ouvert = 1, niveau = 'high', tempo = 0; const partition = [];

  function lireTemps() { return tempsUrl !== 'auto' ? tempsUrl : settings.meteo !== 'auto' ? settings.meteo : tempsDuMoment(s); }
  function appliquer() {                                 // réglages changés, ou qualité changée
    const n = saison(), change = n !== s; s = n; manteau.saison(s);
    if (change) { aRelever = 2; if (temps) { sol = solVise(s, lireTemps()); renderer.shadowMap.needsUpdate = true; } if (s !== 'noel') show = -1; }
  }
  function qualite(q) { niveau = q; chutes.qualite(PART[q] * (reduit ? .3 : 1)); manteau.U.amFin.value = ciel.U.uFin.value = q === 'high' ? 1 : 0; }   // grain fin et paillettes : seulement en qualité haute

  /* ---------- Sons : pluie, bourrasques, tonnerre, feux, grelots ---------- */
  let bruit = null;
  function sons() {
    if (!AU.ctx || AU.ctx.state !== 'running' || !AU.noise) return; const c = AU.ctx, t = c.currentTime;
    if (!bruit) { const voie = (type, f, q) => { const b = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); b.buffer = AU.noise; b.loop = true; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.value = 0; b.connect(k).connect(g).connect(AU.master); b.start(); return { g:g.gain, f:k.frequency }; }; bruit = { pluie:voie('highpass', 2600, .4), toit:voie('bandpass', 520, .7), vent:voie('bandpass', 420, 3) }; }
    const dedans = AU.outdoor < .5; bruit.pluie.g.setTargetAtTime(e.pluie * (dedans ? .006 : .045), t, .5); bruit.toit.g.setTargetAtTime(e.pluie * (dedans ? .05 : .02), t, .5);
    const v = Math.max(0, e.vent - 1.5) / 5.5; bruit.vent.g.setTargetAtTime(v * (dedans ? .02 : .10) * (.6 + .4 * Math.sin(t * .7)), t, .4); bruit.vent.f.setTargetAtTime(360 + 240 * Math.sin(t * .43) * v, t, .5);
  }
  function souffle(retard, duree, f0, f1, force) { if (!AU.ctx || AU.ctx.state !== 'running') return; const c = AU.ctx, t = c.currentTime + retard, b = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); b.buffer = AU.noise; b.loop = true; k.type = 'lowpass'; k.frequency.setValueAtTime(f0, t); k.frequency.exponentialRampToValueAtTime(f1, t + duree); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(force * (AU.outdoor < .5 ? .35 : 1), t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + duree); b.connect(k).connect(g).connect(AU.master); b.start(t, Math.random()); b.stop(t + duree + .05); }
  function grelots() { if (!AU.ctx || AU.ctx.state !== 'running') return; const c = AU.ctx, d = noel.place.distanceTo(camera.position), g = c.createGain(), k = c.createBiquadFilter(), b = c.createBufferSource(), t = c.currentTime; b.buffer = AU.noise; k.type = 'bandpass'; k.frequency.value = 7200; k.Q.value = 4; g.gain.setValueAtTime(.16 * Math.max(0, 1 - d / 70), t); g.gain.exponentialRampToValueAtTime(.0001, t + .13); b.connect(k).connect(g).connect(AU.master); b.start(t, Math.random()); b.stop(t + .15); }
  ciel.eclate = () => souffle(.12, 1.1, 900, 60, .3);

  function spectacle() {
    if (s !== 'noel') return; if (show >= 0) { annoncer('Spectacle de lumières', 'Il est déjà commencé : levez les yeux !'); return; }
    show = 0; tir = 0; annoncer('Spectacle de lumières', reduit ? 'Les guirlandes suivent la musique.' : 'La nuit tombe, les guirlandes suivent la musique. Le Père Noël n’est pas loin…', 5200); noel.envoler();
  }
  function avancer(dt, n, lance) {
    if (!s) appliquer(); const voulu = lireTemps(), W = TEMPS[voulu], premier = !temps;
    if (voulu !== temps) { if (temps && TEMPS[temps].pluie && !W.pluie) arc = 1.25; temps = voulu; }
    const k = premier ? 1 : 1 - Math.exp(-dt * 3 / FONDU); for (const c in e) e[c] += ((reduit && c === 'vent' ? W[c] * .3 : W[c]) - e[c]) * k;
    const but = solVise(s, temps); sol = premier ? but : sol + Math.sign(but - sol) * Math.min(Math.abs(but - sol), dt * (but > sol ? .012 : .02));   // la neige monte en une minute, fond en quarante secondes
    if (aRelever && !--aRelever) manteau.relever();
    const U = manteau.U; U.amNeige.value = sol; U.amMouille.value = e.mouille;

    // Spectacle : il part seul à la tombée de la nuit, ou avec la boîte au pied du sapin
    if (s === 'noel' && lance) { if (n > .9 && !vuNuit) { vuNuit = true; if (show < 0 && settings.time === 'auto') spectacle(); } else if (n < .1) vuNuit = false; }
    if (show >= 0) { show += dt; if (show > SPECTACLE) { show = -1; } } nuitVoulue = show >= 0 && show < SPECTACLE - 4 ? 1 : 0; nuit += (nuitVoulue - nuit) * Math.min(1, dt * .9); if (nuit < .002 && !nuitVoulue) nuit = 0;
    if (show >= 0) {
      const t = AU.ctx && AU.ctx.state === 'running' ? AU.ctx.currentTime : 0; while (partition.length && partition[0][0] <= t) { noel.jouer(partition.shift()[1]); silence = 0; }
      if ((silence += dt) > 1.6 && (tempo += dt) > .5) { tempo = 0; noel.jouer(Math.random(), .9); }                          // musique coupée : un battement régulier
    } else partition.length = 0;
    const fete = !reduit && n > .7 && ((show > SPECTACLE * .55 && show < SPECTACLE - 5) || (nouvelAn() && s === 'noel')); if (fete && lance && (tir -= dt) < 0) { ciel.tirer(); souffle(0, 1, 500, 2200, .035); tir = show >= 0 ? .45 + Math.random() * .8 : 3 + Math.random() * 6; }

    // Lumière du jour, ciel, brume : on part des valeurs que applyTime vient de poser
    const gros = e.couvert * e.couvert, jour = 1 - n; ciel.maj(dt, renderer.domElement.height);
    sun.intensity *= 1 - .78 * gros; hemi.intensity *= 1 + .12 * gros * jour - .3 * e.orage; tmp.set('#dfe7f2'); sun.color.lerp(tmp, gros * .7 * jour);
    if (!reduit && e.orage > .6 && (foudre -= dt) < 0) { foudre = 5 + Math.random() * 11; const d = ciel.frapper(); souffle(d, 3.2, 420, 45, .5); souffle(d + .25, 2.2, 160, 40, .4); }
    if (ciel.eclair > .01) { hemi.intensity += ciel.eclair * 2.2; } if (ciel.feu > .01) { hemi.color.lerp(ciel.lueur, ciel.feu * .5); hemi.intensity += ciel.feu * .35; } else hemi.color.set('#d6eaff');
    gris.set('#aeb9c6').lerp(tmp.set('#5d6875'), e.orage).lerp(tmp.set('#d98f74'), Math.max(0, 1 - Math.abs(n - .5) * 2) * .45).lerp(tmp.set('#1a2236'), doux(.45, .95, n));
    const C = ciel.U; C.uCouvert.value = e.couvert; C.uNuit.value = n; C.uGris.value.copy(gris); C.uAurore.value = niveau === 'low' || (s !== 'noel' && s !== 'hiver') ? 0 : doux(.75, 1, n) * (1 - doux(.3, .75, e.couvert)); arc = Math.max(0, arc - dt / 45); C.uArc.value = Math.min(1, arc) * jour * (1 - e.pluie);
    const la = dehors(camera.position.x, camera.position.z) ? 1 : 0; ouvert += (la - ouvert) * Math.min(1, dt * 3); renderer.toneMappingExposure = expo * (1 - ouvert * jour * (.10 * gros + .30 * e.orage));      // sous l'orage, l'image s'assombrit ; pas dans les boutiques
    const [pres, loin] = brume(), b = e.brume; scene.fog.near = pres * (1 - .93 * b); scene.fog.far = loin * (1 - .62 * b); scene.background.lerp(gris, Math.min(1, gros * .8 + b * .3)); scene.fog.color.copy(scene.background);
    etoiles.material.opacity *= 1 - gros; nuages.visible = e.couvert < .8; nuages.children[0].material.emissive.lerp(gris, gros);
    ton.set('#ffffff').lerp(tmp.set('#5f7098'), doux(.3, 1, n)).multiplyScalar(1 - .25 * e.orage); U.amTon.value.set('#cdd6e2').lerp(tmp.set('#5a6a90'), doux(.2, .95, n)); U.amCiel.value.copy(scene.background).multiplyScalar(1 + ciel.eclair * 3);
    chutes.maj(dt, voltige(s, temps, n), e, n, ton); pas.maj(dt, sol, lance ? joueur() : null, passants, tmp.set('#6f86ad').lerp(gris, .3).multiplyScalar(1 - .82 * n));
    if (s === 'noel') { noel.maj(dt, { nuit:n, show:show >= 0 ? 1 : 0, vol:n > .55, hauteur:renderer.domElement.height * camera.projectionMatrix.elements[5] * .5 }); if (noel.enVol && lance && (tempo2 += dt) > .22) { tempo2 = 0; grelots(); } } else { noel.vol.visible = false; }
    sons();
  }
  return {
    appliquer, qualite, avancer, spectacle, saison, manteau, chutes, ciel, noel, etat:e,
    note(t, m) { if (show >= 0) partition.push([t, (m % 12) / 12]); },
    /** nuit imposée par le spectacle, et part du jour qui entre dans les boutiques */
    get nuit() { return nuit; }, /** 0 dans la rue, 1 dans une boutique, avec un fondu sur le seuil */ get dedans() { return 1 - ouvert; }, get jour() { return 1 - .45 * e.couvert * e.couvert; }, get temps() { return temps; }, get sol() { return sol; }, set sol(v) { sol = v; }, get enSpectacle() { return show >= 0; },
  };
}
