// L'atelier du parfumeur (Les Senteurs Gourmandes) : on compose goutte à goutte devant l'orgue à parfums, pour un client ou pour soi.
// Chaque ingrédient a sa note de musique : tête aiguë, cœur au milieu, fond grave. « Sentir » joue le parfum.
import * as THREE from 'three';
import { FAMILLES, ETAGES, FLACON, MINIMUM, PYRAMIDE, analyser, noter, plusProche, baptiser } from './regles.js';
import { etoiles } from './interface.js';

const GAMME = [0, 2, 4, 7, 9, 12, 14, 16], BASE = { tete:659.3, coeur:329.6, fond:164.8 }, CLES = Object.keys(FAMILLES);
const NEUTRE = '#f3e6c4';

export function creerAtelier({ donnees, monde, ui, progres, fin, groupe, camera:cadrer, son, esc, guider, produit }) {
  const { ingredients, commandes, parfums } = donnees, parId = Object.fromEntries(ingredients.map(i => [i.id, i])), rang = {};
  for (const e of Object.keys(ETAGES)) ingredients.filter(i => i.etage === e).forEach((i, n) => { rang[i.id] = n; });
  const { g, places } = monde.orgue(ingredients); groupe.add(g);
  const becher = monde.becher(), pip = monde.pipette(), vitrine = new THREE.Group(); becher.g.position.set(0, 0, .15); becher.g.visible = pip.g.visible = false; g.add(becher.g, pip.g, pip.goutte, vitrine);
  let recette = {}, commande = null, etage = 'tete', P = null, gestes = [], total = 0, fini = null;

  const couleur = () => { const c = new THREE.Color(0, 0, 0), t = new THREE.Color(); let n = 0; for (const k in recette) if (recette[k]) { c.add(t.set(parId[k].c).multiplyScalar(recette[k])); n += recette[k]; } return n ? '#' + c.multiplyScalar(1 / n).getHexString() : NEUTRE; };
  const noteDe = i => BASE[i.etage] * 2 ** (GAMME[rang[i.id]] / 12), jouer = (i, vol = .07, d = .5) => { son.tone(noteDe(i), noteDe(i) * .998, d, vol, 'sine'); son.tone(noteDe(i) * 2, noteDe(i) * 1.99, d * .45, vol * .3, 'triangle'); };
  function exposer() {   // les trois derniers parfums du visiteur restent à côté de l'orgue
    vitrine.clear(); progres.etat.parfums.slice(0, 3).forEach((p, i) => { const f = monde.flacon(p.couleur, .8); f.position.set(-.3 + i * .09, .002, .13); f.rotation.y = .2 - i * .1; vitrine.add(f); });
  }
  exposer();

  /* ---------- Gestes de la pipette : prélever, verser, laisser tomber la goutte ---------- */
  function verser(i) { gestes.push({ i, t:0 }); if (gestes.length > 3) gestes.splice(0, gestes.length - 3); }
  const A = new THREE.Vector3(), B = new THREE.Vector3(), doux = k => k * k * (3 - 2 * k);
  function maj(dt) {
    if (!P && !fini) return; becher.maj(dt); const q = gestes[0], haut = becher.haut + .05; B.set(0, haut, .15);
    if (!q) { pip.g.position.lerp(A.set(.075, haut + .02, .13), Math.min(1, dt * 6)); pip.goutte.visible = false; return; }
    q.t += dt * (gestes.length > 1 ? 2.6 : 1.5); const p = places[q.i.id];
    if (q.t < .3) pip.g.position.lerp(A.set(p.x, p.y + .07, p.z), Math.min(1, dt * 16)); else pip.g.position.lerp(B, Math.min(1, dt * 14));
    const c = (q.t - .62) / .3; pip.goutte.visible = c > 0 && c < 1; if (pip.goutte.visible) { pip.goutte.material.color.set(q.i.c); pip.goutte.position.set(0, haut + (becher.niveau - haut) * c * c, .15); }
    if (q.t > .92) { gestes.shift(); son.tone(1300, 420, .12, .05); }
  }

  /* ---------- Écrans ---------- */
  function radar(profil, cible) {
    const n = CLES.length, R = 40, pt = (v, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return `${(66 + Math.cos(a) * R * v).toFixed(1)},${(66 + Math.sin(a) * R * v).toFixed(1)}`; }, max = v => Math.max(.001, ...CLES.map(k => v[k] || 0)), poly = v => { const m = max(v); return CLES.map((k, i) => pt(.06 + .94 * (v[k] || 0) / m, i)).join(' '); };
    return `<svg viewBox="0 0 132 132" role="img" aria-label="${cible ? 'Votre parfum comparé à la demande' : 'Profil du parfum'}">${[1, .5].map(v => `<polygon points="${CLES.map((_, i) => pt(v, i)).join(' ')}" fill="none" stroke="#dccfba"/>`).join('')}
      ${cible ? `<polygon points="${poly(cible)}" fill="none" stroke="#1d1b19" stroke-width="1.6" stroke-dasharray="3 3"/>` : ''}${profil ? `<polygon points="${poly(profil)}" fill="#a85d3a55" stroke="#a85d3a" stroke-width="2" stroke-linejoin="round"/>` : ''}
      ${CLES.map((k, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return `<text x="${(66 + Math.cos(a) * 51).toFixed(1)}" y="${(66 + Math.sin(a) * 55 + 3).toFixed(1)}" font-size="8.5" font-weight="600" text-anchor="middle" fill="#5f584f">${FAMILLES[k]}</text>`; }).join('')}</svg>`;
  }
  const mesure = A => `<div class="qpyr">${Object.keys(ETAGES).map(e => `<div>${ETAGES[e]}<span class="piste"><i style="transform:scaleX(${Math.min(1, A.parts[e] / .7).toFixed(3)})"></i><u style="left:${(PYRAMIDE[e] / .7 * 100).toFixed(1)}%"></u></span></div>`).join('')}<span class="doux">Les traits marquent l’équilibre idéal.</span></div>`;

  function ouvrir() {
    fini = null; vitrine.visible = true; becher.g.visible = pip.g.visible = false; cadrer(g, [0, .36, .72], [0, .075, .0], 40, true);
    P = ui.panneau({ cote:true, titre:'L’atelier du parfumeur', sous:'Vingt gouttes, trois étages, et votre nez pour décider.', fermer:quitter,
      corps:`<button class="qcom" data-c=""><strong>Création libre</strong>Composez ce que vous voulez, sans commande ni note.</button><h3>Un client attend</h3>${commandes.map(c => `<button class="qcom" data-c="${c.id}"><strong>${esc(c.qui)}</strong>${esc(c.texte)}</button>`).join('')}` });
    P.$$('[data-c]').forEach(b => b.addEventListener('click', () => commencer(commandes.find(c => c.id === b.dataset.c) || null)));
  }
  function commencer(c, depart = {}) {
    commande = c; recette = { ...depart }; etage = 'tete'; gestes = []; fini = null; becher.vider(); becher.g.visible = pip.g.visible = true; vitrine.visible = false; cadrer(g, [.02, .34, .58], [0, .085, .06], 40, true);
    P = ui.panneau({ cote:true, titre:c ? esc(c.qui) : 'Création libre', sous:c ? esc(c.texte) : 'La tête s’envole en premier, le cœur donne le caractère, le fond reste.', fermer:quitter, corps:'<div class="qbilan"></div><div class="qong" role="tablist"></div><div class="qting"></div>',
      pied:'<button class="qb" data-fin type="button"></button><button class="qb clair" data-sentir type="button">Sentir</button><button class="qb clair" data-vider type="button">Vider</button>' });
    P.$('[data-vider]').addEventListener('click', () => { recette = {}; gestes = []; becher.vider(); son.noiseBurst(.3, 900, 1, .1); dessiner(); });
    P.$('[data-sentir]').addEventListener('click', sentir); P.$('[data-fin]').addEventListener('click', terminer); dessiner();
  }
  function dessiner() {
    const A = analyser(recette, ingredients); total = A.total; becher.remplir(total / FLACON); becher.teinter(couleur());
    P.$('.qbilan').innerHTML = `<div class="qprof">${radar(total ? A.profil : null, commande && commande.cible)}${mesure(A)}</div>`;
    P.$('.qong').innerHTML = Object.keys(ETAGES).map(e => { const n = ingredients.reduce((s, i) => s + (i.etage === e ? recette[i.id] || 0 : 0), 0); return `<button type="button" role="tab" aria-selected="${e === etage}" data-e="${e}">${ETAGES[e]}<small>${n}</small></button>`; }).join('');
    P.$$('[data-e]').forEach(b => b.addEventListener('click', () => { etage = b.dataset.e; dessiner(); P.$(`[data-e="${etage}"]`).focus(); }));
    P.$('.qting').innerHTML = ingredients.filter(i => i.etage === etage).map(i => { const n = recette[i.id] || 0; return `<div class="qing${n ? ' on' : ''}"><i style="--c:${i.c}"></i>${i.nom}<span><button type="button" data-m="${i.id}" aria-label="Retirer une goutte ${i.de}"${n ? '' : ' disabled'}>−</button><b>${n}</b><button type="button" data-p="${i.id}" aria-label="Ajouter une goutte ${i.de}"${total >= FLACON ? ' disabled' : ''}>+</button></span></div>`; }).join('');
    P.$$('[data-p]').forEach(b => b.addEventListener('click', () => changer(b.dataset.p, 1, 'p'))); P.$$('[data-m]').forEach(b => b.addEventListener('click', () => changer(b.dataset.m, -1, 'm')));
    const f = P.$('[data-fin]'); f.disabled = total < MINIMUM; f.textContent = total < MINIMUM ? `Encore ${MINIMUM - total} goutte${MINIMUM - total > 1 ? 's' : ''}` : commande ? 'Faire sentir au client' : 'Mettre en flacon';
  }
  function changer(id, d, bouton) {
    const n = (recette[id] || 0) + d; if (n < 0 || (d > 0 && total >= FLACON)) return; recette[id] = n; if (!n) delete recette[id]; if (d > 0) { verser(parId[id]); jouer(parId[id]); }
    const haut = P.corps.scrollTop; dessiner(); P.corps.scrollTop = haut; const b = P.$(`[data-${bouton}="${id}"]`); if (b && !b.disabled) b.focus({ preventScroll:true });
  }
  function sentir() {   // arpège du fond vers la tête, le volume suit le nombre de gouttes
    const L = ingredients.filter(i => recette[i.id]).sort((a, b) => noteDe(a) - noteDe(b)); L.forEach((i, n) => setTimeout(() => { if (P || fini) jouer(i, .03 + .055 * recette[i.id] / 8, 1.5); }, n * 130)); brume(.6);
  }
  function brume(k) { const p = g.localToWorld(new THREE.Vector3(0, becher.haut + .03, .15)); monde.gerbe(p, { n:Math.round(60 * k), couleur:couleur(), force:.32, chute:-.05, dur:1.6, taille:.035 }); }

  function terminer() {
    const N = commande && noter(recette, commande, ingredients), c = couleur(), proche = plusProche(recette, parfums, ingredients), propose = baptiser(recette, ingredients); fini = { c };
    gestes = []; becher.g.visible = pip.g.visible = false; const f = monde.flacon(c, 1.25); f.position.set(0, 0, .15); vitrine.clear(); vitrine.add(f); vitrine.visible = true; cadrer(g, [.05, .2, .5], [0, .08, .12], 34, true); brume(1.4); son.noiseBurst(.35, 5500, .6, .4); sentir();
    const avis = !N ? 'Votre parfum macère déjà. Il lui manque un nom.' : N.interdit ? `« Il y a ${esc(parId[commande.evite].nom.toLowerCase())} dedans, non ? J’avais dit sans. »` : N.manque ? `« C’est joli, mais je ne retrouve pas la note ${esc(parId[commande.veut].de)} que j’espérais. »` : ['« Ce n’est pas du tout ce que j’imaginais. On recommence ? »', '« On s’en approche. Il manque encore quelque chose. »', '« Très beau. Je le porterais volontiers. »', '« C’est exactement ça. Comment avez-vous fait ? »'][N.etoiles];
    const ligne = N && !N.interdit && !N.manque && N.etoiles < 3 ? N.equilibre < .7 ? 'Piste : rapprochez les trois barres de leurs traits.' : 'Piste : votre dessin doit épouser celui en pointillés.' : '';
    P = ui.panneau({ cote:true, titre:N ? 'Le verdict' : 'En flacon', fermer:quitter,
      corps:`${N ? `<div class="qres">${etoiles(N.etoiles)}<div class="grand">${N.pourcent} %</div></div>` : ''}<p>${avis}</p>${ligne ? `<p class="doux">${ligne}</p>` : ''}<label for="qNom">Nom du parfum</label><input type="text" id="qNom" maxlength="32" value="${esc(propose)}" autocomplete="off">
        <h3>Dans la boutique, le plus proche</h3><p>${esc(proche.p.nom)}, ${proche.c > .93 ? 'presque un jumeau' : proche.c > .8 ? 'de la même famille' : 'de loin'}. <span class="doux">Ressemblance calculée par le jeu, d’après les notes publiées par la marque. Votre création n’est pas en vente.</span></p><button class="qb clair petit" data-guide type="button">Me guider jusqu’à lui</button>`,
      pied:`<button class="qb" data-garder type="button">Garder ce parfum</button><button class="qb clair" data-fiche type="button">Télécharger la fiche</button><button class="qb clair" data-reprendre type="button">Reprendre le mélange</button>` });
    const nom = () => P.$('#qNom').value.trim().slice(0, 32) || propose, ici = { ...recette }, cmd = commande;
    if (N) fin('parfum', N.etoiles, N.pourcent); else fin('parfum', 0, 0);
    P.$('[data-garder]').addEventListener('click', () => { progres.garderParfum({ nom:nom(), couleur:c, etoiles:N ? N.etoiles : 0, recette:ici }); exposer(); son.tone(523, 1046, .25, .08); ouvrir(); });
    P.$('[data-fiche]').addEventListener('click', () => fiche({ nom:nom(), couleur:c, recette:ici }));
    P.$('[data-reprendre]').addEventListener('click', () => { exposer(); commencer(cmd, ici); });
    P.$('[data-guide]').addEventListener('click', () => { const o = produit('senteurs', proche.p); ui.clore(); if (o) guider(o, proche.p.nom); });
  }
  function quitter() { P = null; fini = null; gestes = []; becher.g.visible = pip.g.visible = false; vitrine.visible = true; exposer(); cadrer(null); }

  /* ---------- Fiche de formule, à garder en image ---------- */
  function fiche({ nom, couleur:c, recette:r }) {
    const W = 1080, H = 1350, k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d'), A = analyser(r, ingredients), police = getComputedStyle(document.body).fontFamily;
    x.fillStyle = '#fbf3e8'; x.fillRect(0, 0, W, H); x.fillStyle = c; x.fillRect(0, 0, W, 26); x.fillStyle = '#1d1b19'; x.textBaseline = 'alphabetic'; let t = 92; do { x.font = `700 ${t}px ${police}`; t -= 4; } while (x.measureText(nom).width > 640 && t > 36); x.fillText(nom, 80, 190);
    x.font = `500 32px ${police}`; x.fillStyle = '#6f6a63'; x.fillText('Formule composée à l’atelier du parfumeur', 80, 246);
    x.fillStyle = c; x.beginPath(); x.roundRect(806, 150, 170, 200, 24); x.fill(); x.strokeStyle = 'rgba(29,27,25,.35)'; x.lineWidth = 6; x.beginPath(); x.roundRect(792, 136, 198, 228, 32); x.stroke(); x.fillStyle = '#2b1c14'; x.fillRect(850, 62, 82, 74);
    let y = 440; for (const e of Object.keys(ETAGES)) { x.fillStyle = '#a85d3a'; x.font = `700 38px ${police}`; x.fillText(`${ETAGES[e]}, ${Math.round(A.parts[e] * 100)} %`, 80, y); y += 58; const L = ingredients.filter(i => i.etage === e && r[i.id]); if (!L.length) { x.fillStyle = '#6f6a63'; x.font = `500 32px ${police}`; x.fillText('Rien à cet étage', 80, y); y += 50; }
      L.forEach((i, n) => { const px = 80 + n % 2 * 470; x.fillStyle = i.c; x.beginPath(); x.arc(px + 13, y - 11, 13, 0, 7); x.fill(); x.fillStyle = '#1d1b19'; x.font = `500 32px ${police}`; x.fillText(`${i.nom}, ${r[i.id]} goutte${r[i.id] > 1 ? 's' : ''}`, px + 42, y); if (n % 2 || n === L.length - 1) y += 50; }); y += 38; }
    x.fillStyle = '#6f6a63'; x.font = `500 27px ${police}`; x.fillText('Création de jeu, qui n’est pas en vente. La ville du Groupe Novi, lucas-troteseil.fr/ville', 80, H - 70);
    k.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `parfum-${nom.normalize('NFD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'sans-nom'}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }, 'image/png');
  }
  return { ouvrir, maj, fiche, reprendre:p => commencer(null, p.recette), g };
}
