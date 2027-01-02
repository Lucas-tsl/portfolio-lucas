// Tubes, flacons, pots et étuis de Pûr Eden et de Physiomins, d'après les photos officielles.
// Formes, cotes (en millimètres) et textes des étiquettes sont dans catalogue/contenants.json ; ici, comment chaque chose se dessine.
// En rayon, l'étiquette vient de la planche commune : le contenant ne coûte pas d'appel de dessin en plus.
import * as THREE from 'three';

const MM = .001, PI = Math.PI, DIDOT = 'Didot, "Bodoni 72", "Playfair Display", Georgia, "Times New Roman", serif';
const BLANC = '#fbfaf8', NOIR = '#17171a', GRIS = '#55565a';

export function creerContenants({ bouchons, faces, donnees, mesh, geo, mat, prof, fresnelMat, liquidMat, ribbedCyl, atlasPart, uvPart, textureFrom, inkMat, darker, SANS }) {
  const { gammes = {}, produits = {}, etiquettesBlanches = {} } = donnees || {}, cache = new Map(), G = () => new THREE.Group();
  const une = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
  const sombre = c => { const k = new THREE.Color(c); return k.r * .3 + k.g * .6 + k.b * .1 < .3; };
  const melange = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

  /* ---------- étiquettes : V est la largeur visible de face, centrée sur le dessin ---------- */
  function texte(x, t, X, Y, taille, { encre, poids = 500, police = SANS, sens = 'center', max, espace = 0, style = '' }) {
    x.font = `${style} ${poids} ${taille}px ${police}`; x.fillStyle = encre; x.textAlign = sens; x.textBaseline = 'middle'; if ('letterSpacing' in x) x.letterSpacing = `${espace * taille}px`;
    const l = x.measureText(t).width; x.save(); x.translate(X, Y); if (max && l > max) x.scale(max / l, max / l); x.fillText(t, 0, 0); x.restore(); if ('letterSpacing' in x) x.letterSpacing = '0px';
  }
  function eden(x, X, Y, l, encre) {   // « PÛR » appuyé, « EDEN » fin
    const s = l * .205; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = encre; const f = p => { x.font = `${p} ${s}px ${SANS}`; };
    f(500); const a = x.measureText('PŮR').width; f(300); const b = x.measureText('EDEN').width, k = l / (a + b + s * .34); x.save(); x.translate(X - l / 2, Y); x.scale(k, 1); f(500); x.fillText('PŮR', 0, 0); f(300); x.fillText('EDEN', a + s * .34, 0); x.restore();
  }
  function vague(x, W, H, V, y, c, traits) {   // relief de couleur en bas, surmonté de courbes fines
    const u = V / 100, X0 = W / 2 - V / 2, onde = (d, k) => { x.beginPath(); for (let i = 0; i <= 60; i++) { const X = i / 60 * W, a = (X - X0) / V; x.lineTo(X, y * H + d + (Math.sin(a * 5.2 + 2.1) * 6 + a * 3) * u * k); } };
    onde(0, 1); x.lineTo(W, H); x.lineTo(0, H); x.fillStyle = c; x.fill(); if (traits === 0) return; x.strokeStyle = c; x.lineWidth = .45 * u; for (let i = 1; i < 6; i++) { onde(-i * 1.7 * u, 1 + i * .16); x.stroke(); }
  }
  const bio = (x, X, Y, r, encre) => { x.strokeStyle = encre; x.lineWidth = r * .09; x.beginPath(); x.ellipse(X, Y, r, r * .66, 0, .5, 5.9); x.stroke(); texte(x, 'BIO', X, Y + r * .04, r * .74, { encre, poids:700 }); };
  function etiquetteEden(x, W, H, V, s, nu) {
    const [nom, teinte0] = gammes[s.gamme] || ['', '#ccc'], teinte = s.teinte || teinte0, encre = GRIS, X = W / 2, u = V / 100, [yM, yG, yN, yB, yV] = s.y; if (yV < 1) vague(x, W, H, V, yV, teinte, s.traits); if (nu) return;
    eden(x, X, yM * H, 66 * u, s.ancien ? '#1f1f22' : encre); let y = yN * H;
    if (s.ancien) { texte(x, 'L’ART DE L’ÉVEIL DES SENS', X, yM * H + 9.5 * u, 4.3 * u, { encre:'#333', max:62 * u }); x.strokeStyle = teinte; x.lineWidth = 4 * u; x.beginPath(); x.arc(X, yG * H, 6.6 * u, 0, 7); x.stroke(); }
    else { texte(x, nom, X, yG * H, 6.4 * u, { encre, poids:400, espace:.16, max:70 * u }); x.fillStyle = encre; x.fillRect(X - 33 * u, yG * H + 6 * u, 66 * u, .5 * u); }
    s.nom.forEach(t => { texte(x, t, X, y, 6.1 * u, { encre:'#333438', poids:700, max:76 * u }); y += 7.4 * u; }); s.en.forEach(t => { texte(x, t, X, y, 5.2 * u, { encre, poids:400, style:s.ancien ? '' : 'italic', max:72 * u }); y += 6 * u; });
    if (yB) bio(x, X, yB * H, 8 * u, encre); const bas = s.bas ?? 'PURS EXTRAITS BOTANIQUES'; if (bas) texte(x, bas, X, yV < 1 ? H * (yV + (1 - yV) * .68) : H * .92, 4.1 * u, { encre:sombre(teinte) ? '#fff' : '#4a3f40', poids:600, espace:.1, max:72 * u });
  }
  function etiquetteSolaire(x, W, H, V, s, nu) {
    const X = W / 2, u = V / 100, blanc = '#fff'; vague(x, W, H, V, .82, '#fbeee6'); x.fillStyle = '#fb9a1c'; x.fillRect(0, H * .94, W, H * .06); if (nu) return;
    eden(x, X, H * .10, 70 * u, blanc); const y = H * .10 + 28 * u; texte(x, s.fps, X - 2 * u, y, 34 * u, { encre:blanc, poids:800 }); ['SPF', 'UVA', 'UVB'].forEach((t, i) => texte(x, t, X + 28 * u, y + (i - 1) * 8 * u, 4.2 * u, { encre:blanc, poids:700 })); x.strokeStyle = blanc; x.lineWidth = .5 * u; x.beginPath(); x.arc(X + 28 * u, y, 5 * u, 0, 7); x.stroke();
    texte(x, s.nom, X, y + 21 * u, 7.4 * u, { encre:blanc, poids:700 }); texte(x, s.sous, X, y + 28.5 * u, 6.2 * u, { encre:blanc, poids:400 }); x.fillStyle = blanc; x.fillRect(X - 21 * u, y + 33.5 * u, 42 * u, 7.4 * u); texte(x, s.fini, X, y + 37.4 * u, 5.2 * u, { encre:'#f0850f', poids:700, max:38 * u }); texte(x, s.pour, X, y + 46 * u, 5.6 * u, { encre:blanc, poids:700 });
    x.beginPath(); x.arc(X + 22 * u, Math.min(H * .72, y + 68 * u), 10 * u, 0, 7); x.stroke(); x.lineCap = 'round'; x.lineWidth = 1.6 * u; for (let i = -2; i < 3; i++) { x.beginPath(); x.moveTo(X + 22 * u, H * .72 + 6 * u > y + 74 * u ? y + 74 * u : H * .72 + 6 * u); x.lineTo(X + (22 + i * 3) * u, Math.min(H * .72, y + 68 * u) - (6 - Math.abs(i)) * u); x.stroke(); }
    texte(x, 'HAUTE PROTECTION', X, H * .885, 5 * u, { encre:'#f0850f', poids:700, espace:.08, max:64 * u });
  }
  function plante(x, X, Y, l, graine, c) {   // grande silhouette végétale ton sur ton
    let n = graine * 9301 + 7; const r = () => (n = (n * 16807) % 2147483647) / 2147483647, feuille = (a, b, L, e, t) => { x.save(); x.translate(a, b); x.rotate(t); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(e, -L * .3, e * .8, -L * .75, 0, -L); x.bezierCurveTo(-e * .8, -L * .75, -e, -L * .3, 0, 0); x.fill(); x.restore(); };
    x.save(); x.globalAlpha = .17; x.fillStyle = x.strokeStyle = c; x.lineWidth = l * .014; x.translate(X, Y); x.rotate((r() - .5) * .5);
    if (graine % 3 === 0) { for (let i = 0; i < 7; i++) feuille(0, -l * .1, l * .75, l * .17, i * .9 + r() * .3); x.beginPath(); x.arc(0, -l * .1, l * .1, 0, 7); x.fill(); } else { x.beginPath(); x.moveTo(0, l * .5); x.quadraticCurveTo(l * .1, 0, 0, -l * .55); x.stroke(); for (let i = 0; i < 6; i++) { const y = l * (.4 - i * .17), s = i % 2 ? 1 : -1; feuille(l * .03, y, l * (.52 - i * .035), l * (graine % 3 === 1 ? .12 : .20), s * (.75 + r() * .4)); } feuille(0, -l * .5, l * .36, l * .10, 0); }
    x.restore();
  }
  const marque = (x, X, Y, l) => texte(x, 'PHYSIOMINS', X, Y, l * .125, { encre:'#26211f', poids:700, police:DIDOT, espace:.13, max:l });
  function etiquettePhysio(x, W, H, V, s, nu, graine) {
    const X = W / 2, large = H < V * .8, u = Math.min(V, H * 1.35) / 100, D = X + V * (s.tube ? .36 : .455), G0 = X - V * .455, noir = '#26211f'; if (nu) return;
    plante(x, X - V * .2, H * (s.tube ? .66 : .56), s.tube ? V * .85 : Math.min(V, H) * .62, graine, sombre(s.encre) ? '#fff6ee' : '#ffffff'); marque(x, X, s.tube ? H * .15 : Math.max(H * .10, 9 * u), V * (s.tube ? .74 : large ? .66 : .80));
    const T = s.tube ? 8.6 : large ? (s.nom.length > 1 ? 11 : 13) : 12.4, k = s.tube ? .56 : 1, max = V * (s.tube ? .74 : .92), fin = { sens:'right', max }; let y = s.tube ? H * .36 : H * (large ? (s.nom.length > 1 ? .32 : .40) : s.nom.length > 1 ? .35 : .42);
    s.nom.forEach(t => { texte(x, t, D, y, T * u, { ...fin, encre:s.encre, poids:700 }); y += T * u * 1.06; }); y -= T * u * .25; s.claim.forEach(t => { texte(x, t, D, y, 6.4 * k * u, { ...fin, encre:noir, poids:700 }); y += 7 * k * u; }); y += 1.4 * u; s.actif.forEach(t => { texte(x, t, D, y, 6.2 * k * u, { ...fin, encre:s.encre, poids:700 }); y += 7 * k * u; });
    if (s.jours) { const r = 8.6 * u, a = G0 + r, b = H - r - 5 * u; x.strokeStyle = noir; x.lineWidth = .6 * u; x.beginPath(); x.arc(a, b, r, 0, 7); x.stroke(); texte(x, String(s.jours), a, b - 1.4 * u, 9 * u, { encre:noir }); texte(x, 'jours/days', a, b + 4.6 * u, 2.6 * u, { encre:noir, poids:600 }); texte(x, 'COMPLÉMENT ALIMENTAIRE' + (s.bas ? ' / ' + s.bas : ''), D, H - 9.5 * u, 3.9 * u, { ...fin, encre:noir, poids:600, max:V * .72 }); texte(x, 'FOOD SUPPLEMENT', D, H - 5 * u, 3.4 * u, { ...fin, encre:noir }); }
    else if (s.bas) texte(x, s.bas, X, H * .93, 3.4 * u, { encre:noir, poids:600 });
  }
  function infusion(x, W, H, s) {   // boîte blanche, plantes à gauche, nom à droite
    const u = H / 100, D = W * .93; x.fillStyle = '#f7f6f4'; x.fillRect(0, 0, W, H); let n = 77; const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
    const feuille = (X, Y, L, e, a, c) => { x.save(); x.translate(X, Y); x.rotate(a); const g = x.createLinearGradient(-e, 0, e, 0); g.addColorStop(0, darker(c, .8)); g.addColorStop(.5, c); g.addColorStop(1, darker(c, .9)); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(e, -L * .25, e, -L * .7, 0, -L); x.bezierCurveTo(-e, -L * .7, -e, -L * .25, 0, 0); x.fill(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = .4 * u; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -L * .9); x.stroke(); x.restore(); }, X = W * .19, Y = H * .64;
    if (s.bouquet === 'menthe') { x.strokeStyle = '#8bbf4a'; x.lineWidth = .5 * u; for (let i = 0; i < 90; i++) { const a = -PI / 2 + (r() - .5) * 2, l = (24 + r() * 20) * u; x.beginPath(); x.moveTo(X + Math.cos(a) * 12 * u, Y - 6 * u + Math.sin(a) * 12 * u); x.lineTo(X + Math.cos(a + (r() - .5) * .3) * l, Y - 6 * u + Math.sin(a) * l); x.stroke(); } x.strokeStyle = '#6b3a28'; x.lineWidth = 5 * u; x.beginPath(); x.moveTo(X + 4 * u, Y - 2 * u); x.lineTo(X + 27 * u, Y - 8 * u); x.stroke(); for (let i = 0; i < 15; i++) feuille(X + (r() - .5) * 26 * u, Y + (r() * 24) * u, (13 + r() * 9) * u, 6 * u, r() * 6.3, i % 2 ? '#4f9a3c' : '#6db44e'); }
    else { for (let i = 0; i < 7; i++) feuille(X, Y, 40 * u, 10 * u, i * .9 - .4, i % 2 ? '#d8283c' : '#ee4a56'); for (let i = 0; i < 6; i++) feuille(X + 2 * u, Y + 4 * u, 27 * u, 7 * u, i * 1.05 + .4, i % 2 ? '#4a7a34' : '#6c9c48'); for (let i = 0; i < 34; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * 15 * u, a0 = X + 3 * u + Math.cos(a) * q, b0 = Y + Math.sin(a) * q * .8; x.fillStyle = i % 4 ? '#ffffff' : '#f3ecec'; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(a0 + Math.cos(k * 1.257) * 1.7 * u, b0 + Math.sin(k * 1.257) * 1.7 * u, 1.5 * u, 0, 7); x.fill(); } x.fillStyle = '#d8a8a0'; x.beginPath(); x.arc(a0, b0, .8 * u, 0, 7); x.fill(); } }
    marque(x, W / 2, H * .15, W * .62); const o = { sens:'right', max:W * .55 }; texte(x, s.titre, D, H * .34, 8.6 * u, { ...o, encre:'#4a4648', poids:400 }); texte(x, s.nom, D, H * .45, 10 * u, { ...o, encre:s.encre, poids:700 }); s.plantes.forEach((t, i) => texte(x, t, D, H * (.58 + i * .055), 4.6 * u, { ...o, encre:'#4a4648', poids:500 }));
    s.arome.forEach((t, i) => texte(x, t, D - 13 * u, H * (.85 + i * .06), 4.6 * u, { ...o, encre:'#6a6466', style:'italic', police:'Georgia, serif', poids:400 })); x.fillStyle = s.encre; x.beginPath(); x.arc(D - 5 * u, H * .88, 5 * u, 0, 7); x.fill();
  }
  function rollon(x, W, H, V, s) {   // tout est écrit dans la longueur
    const u = V / 10; x.fillStyle = s.fond; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = u * .07; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(W / 2 - V * .5, H * (.02 + i * .012)); x.bezierCurveTo(W / 2, H * (.10 + i * .01), W / 2 + V * .2, H * (.0 + i * .02), W / 2 + V * .7, H * (.14 + i * .012)); x.stroke(); }
    x.save(); x.translate(W / 2, H * .97); x.rotate(-PI / 2); const w = '#ffffff'; x.save(); x.translate(H * .20, -1.0 * u); eden(x, 0, 0, H * .38, w); x.restore(); x.fillStyle = w; x.fillRect(H * .425, -3 * u, .12 * u, 4.4 * u); texte(x, s.nom, H * .46, -1.4 * u, 2.7 * u, { encre:w, poids:600, sens:'left', max:H * .48 }); texte(x, s.en, H * .46, 1.2 * u, 1.8 * u, { encre:w, style:'italic', sens:'left', max:H * .4 }); texte(x, s.sous, H * .02, 3.7 * u, 1.35 * u, { encre:w, sens:'left', max:H * .92 }); x.restore();
  }
  /** Étiquette des eaux de parfum : carré de marque blanc sur couleur, ou étiquette blanche au nom en minuscules. */
  function parfum(x, W, H, p) {
    if (faces.peindre(x, W, H, p.ref)) return;
    const encre = etiquettesBlanches[p.ref], u = W / 100, mots = p.name.split(' '), n = mots.length > 2 ? mots.length - (mots[mots.length - 2].length < 4 ? 2 : 1) : 1, a = mots.slice(0, mots.length - n).join(' ') , b = mots.slice(mots.length - n).join(' '), max = 90 * u;
    x.fillStyle = encre ? '#fdfdfb' : p.c2; x.fillRect(0, 0, W, H);
    if (encre) { texte(x, a.toLowerCase(), W / 2, H * .36, 17 * u, { encre, poids:400, max }); texte(x, b.toLowerCase(), W / 2, H * .53, 17 * u, { encre, poids:700, max }); texte(x, 'EAU DE PARFUM', W / 2, H * .82, 6 * u, { encre:'#4a4040', poids:500 }); return; }
    x.fillStyle = '#fbfaf8'; x.fillRect(W * .22, 0, W * .56, H * .43); ['Les Senteurs', 'Gourmandes'].forEach((t, i) => texte(x, t, W / 2, H * (.17 + i * .062), 8.6 * u, { encre:'#2c2422', poids:600, max:49 * u })); const c = sombre(p.c2) || !/Poire|Musc/.test(p.name) ? '#fff' : '#fffdf6';
    texte(x, a.toUpperCase(), W / 2, H * .585, 11.5 * u, { encre:c, poids:400, max }); texte(x, b.toUpperCase(), W / 2, H * .69, 11.5 * u, { encre:c, poids:700, max }); texte(x, 'EAU DE PARFUM', W / 2, H * .90, 5.4 * u, { encre:c, poids:500 });
  }
  const marqueParfum = () => inkMat('lsgMarque', 768, 240, (x, W, H) => { ['LES SENTEURS', 'GOURMANDES'].forEach((t, i) => texte(x, t, W / 2, H * (.28 + i * .45), H * .42, { encre:'#2a1c16', poids:600, police:'Georgia, serif', max:W * .97 })); });
  function gelDouche(x, W, H, V) {
    const u = V / 100, X = W / 2; x.fillStyle = '#f4f2ee'; x.fillRect(0, 0, W, H); x.fillStyle = '#efdc2f'; x.fillRect(0, 0, W, H * .24); x.fillRect(0, H * .95, W, H * .05); ['LES SENTEURS', 'GOURMANDES'].forEach((t, i) => texte(x, t, X, H * (.08 + i * .085), 9.6 * u, { encre:'#2c2418', poids:600, police:'Georgia, serif', max:74 * u }));
    texte(x, 'GEL DOUCHE 2EN1', X, H * .39, 12.5 * u, { encre:'#1c1a19', poids:700, max:78 * u }); texte(x, 'nomade & rechargeable', X, H * .50, 7.4 * u, { encre:'#1c1a19', style:'italic', poids:600, police:'Georgia, serif', max:70 * u }); x.fillStyle = '#1c1a19'; x.fillRect(X - 38 * u, H * .555, 76 * u, .7 * u); texte(x, '2in1 SHOWER GEL', X, H * .64, 5.6 * u, { encre:'#4a4644' }); texte(x, 'TRAVEL SIZE & REFILLABLE', X, H * .69, 4.6 * u, { encre:'#8a8482', poids:400 }); texte(x, '97 % D’INGRÉDIENTS D’ORIGINE NATURELLE', X, H * .87, 4.4 * u, { encre:'#1c1a19', poids:700, max:70 * u });
  }
  function dessiner(x, W, H, V, p, s, nu) {   // fond compris, sauf s'il est transparent
    const e = s.eden || s.solaire || s.physio; if (s.roll) return rollon(x, W, H, V, s.roll); const fond = s.fond || e?.fond; if (fond) { x.fillStyle = fond; x.fillRect(0, 0, W, H); }
    if (s.eden) etiquetteEden(x, W, H, V, s.eden, nu); else if (s.solaire) etiquetteSolaire(x, W, H, V, s.solaire, nu); else if (s.physio) etiquettePhysio(x, W, H, V, s.physio, nu, +p.ref);
  }
  /** Remet au net les textes d'une photo trop petite : ils sont effacés, puis écrits au même endroit. Places en part de la face. */
  function reecrire(x, W, H, l, { efface, textes, macaron }, fond) {
    const X = v => (W - l) / 2 + v * l, noir = '#2a2422'; x.fillStyle = fond; x.filter = `blur(${l * .004}px)`; efface.forEach(([a, b, c, d]) => x.fillRect(X(a), b * H, (c - a) * l, (d - b) * H)); x.filter = 'none';
    textes.forEach(([t, a, b, taille, max, poids, sens]) => { if (t === '|') { x.fillStyle = noir; x.fillRect(X(a), b * H, l * .002, taille * H); return; } if (t === 'PHYSIOMINS') marque(x, X(a), b * H, max * l); else texte(x, t, X(a), b * H, taille * l, { encre:poids > 500 ? noir : '#6a625e', poids, sens:sens || 'center', max:max * l }); });
    if (macaron) { const [a, b, r] = macaron, q = r * l, Y = b * H; x.strokeStyle = noir; x.lineWidth = q * .05; x.beginPath(); x.arc(X(a), Y, q, 0, 7); x.stroke(); x.fillStyle = noir; x.fillRect(X(a) - q * .5, Y - q * .02, q, q * .04); texte(x, '1', X(a), Y - q * .42, q * .72, { encre:noir, police:DIDOT, poids:400 }); texte(x, 'PERTE', X(a), Y + q * .26, q * .28, { encre:noir, poids:700 }); texte(x, 'DE POIDS', X(a), Y + q * .57, q * .28, { encre:noir, poids:700 }); }
  }
  /** Matière d'une étiquette de w × h mm. ouvert : encre seule, le contenant se voit à travers (en main seulement). */
  function etiquette(p, s, w, h, V, fin, nu, teinte, ouvert) {
    return une(`${p.ref}|${fin}|${!!nu}`, () => {
      const vrai = faces.infos(p.ref), d = (k = 1) => (x, W, H) => { if (vrai) { if (!ouvert || !fin) { x.fillStyle = teinte; x.fillRect(0, 0, W, H); } if (nu) faces.dos(x, W, H, p.ref); else if (s.type === 'tube') faces.peindre(x, W, H, p.ref); else faces.enrouler(x, W, H, p.ref, W * V / w * PI / 1.76 * (s.type === 'roll' ? 1.76 / 1.9 : 1), s.physio || s.type === 'roll' ? 'uni' : ''); if (s.reecrit && !nu) reecrire(x, W, H, W * V / w * PI / 1.76, s.reecrit, faces.infos(p.ref).bord); return; } if (!ouvert || !fin) { x.fillStyle = teinte; x.fillRect(0, 0, W, H); } dessiner(x, W, H, W * V / w * k, p, s, nu); };
      if (!fin) { const L = Math.min(180, 230 * w / h); return atlasPart(L, L * h / w, d()); }
      const q = Math.min(2048 / w, 2048 / h, 1024 / V), W = Math.round(w * q), H = Math.round(h * q); if (vrai) return { m:new THREE.MeshStandardMaterial({ map:faces.texture(W, H, p.ref, d()), roughness:.45, envMapIntensity:.5, ...(ouvert ? { transparent:true, depthWrite:false } : {}) }), u0:0, u1:1, v0:0, v1:1 }; return { m:ouvert ? inkMat('ct' + p.ref + !!nu, W, H, d()) : new THREE.MeshStandardMaterial({ map:textureFrom(W, H, d()), roughness:.45, envMapIntensity:.5 }), u0:0, u1:1, v0:0, v1:1 };
    });
  }

  /* ---------- tubes ---------- */
  function peau(l, b, h, y, fin, dos, plein) {   // moitié avant (ou arrière) d'un tube rond en bas, pincé en haut ; le dessin est projeté de face
    return une(`peau${[l, b, h, y, fin, dos, plein]}`, () => {
      const g = new THREE.CylinderGeometry(1, 1, 1, fin ? 32 : 8, fin ? 14 : 4, true, dos ? PI / 2 : -PI / 2, PI), P = g.attributes.position, U = g.attributes.uv;
      for (let i = 0; i < P.count; i++) { const t = P.getY(i) + .5, a = Math.atan2(P.getX(i), P.getZ(i)), rx = (b + (l - b) * t) / 2, rz = Math.max(.0006, b / 2 * Math.pow(1 - Math.pow(t, 1.35), .8)); P.setXYZ(i, Math.sin(a) * rx, y + t * h, Math.cos(a) * rz); U.setXY(i, .5 + (dos ? -.5 : .5) * Math.sin(a) * (plein ? 1 : rx * 2 / l), t); }
      g.computeVertexNormals(); g.type = 'BufferGeometry'; return g;
    });
  }
  const cannele = c => une('can' + c, () => { const m = new THREE.MeshStandardMaterial({ map:textureFrom(256, 8, (x, w, h) => { for (let i = 0; i < 64; i++) { x.fillStyle = i % 2 ? c : darker(c, .82); x.fillRect(i * 4, 0, 4, h); } }), roughness:.5 }); return m; });
  function clapet(q, r, r2, h, m, S, fin, y = 0) {   // capuchon à charnière : trait d'ouverture et encoche pour le pouce
    mesh(geo('cyl', r2, r, h, S), m, 0, y + h / 2, 0, q); if (!fin) return; const s = mat('#c9c8c6', { roughness:.6 }); mesh(geo('cyl', r * 1.002, r * 1.002, .0004, S, 1, true), s, 0, y + h * .62, 0, q); const o = mesh(geo('sph', r * .42, 20, 12), mat('#e9e8e6', { roughness:.4 }), 0, y + h * .60, r * .80, q); o.scale.set(1, .34, .52);
  }
  function tube(g, p, s, fin) {
    const [l, b, H, c] = s.taille.map(v => v * MM), S = fin ? 48 : 14, h = H - c - .006, blanc = mat(BLANC, { roughness:.35 }), vrai = !!faces.infos(p.ref), fond = s.fond || s.physio?.fond || '#fafaf9', L = s.taille[0], hm = h / MM;
    const e = etiquette(p, s, L, hm, L * .86, fin, false, fond), dos = fin ? etiquette(p, s, L, hm, L * .86, fin, true, fond).m : mat(fond, { roughness:.45 }); mesh(e.u1 === 1 && !e.u0 ? peau(l, b, h, c, fin, false, vrai) : uvPart(peau(l, b, h, c, fin, false, vrai).clone(), e), e.m, 0, 0, 0, g); mesh(peau(l, b, h, c, fin, true, vrai), dos, 0, 0, 0, g);
    const bord = s.physio ? BLANC : fond; mesh(geo('box', l * 1.005, .0066, .0016), fin ? cannele(bord) : mat(bord, { roughness:.5 }), 0, c + h + .003, 0, g); if (s.lisere) mesh(geo('cyl', b * .505 + .0004, b * .5 + .0003, .0045, S, 1, true), blanc, 0, c + .0022, 0, g);
    const q = G(); g.add(q); g.userData.parts = { type:'cap', obj:q, lift:-.03, aside:.05, twist:false }; const r = b / 2, t = s.capuchon;
    if (fin && t !== 'clapet' && t !== 'metal') bouchons.goulot(g, t === 'long' ? c - .004 : c, { r:t === 'lisse' ? r * .46 : r * .40, h:Math.min(c * .46, .0105), sens:-1, epaule:t === 'long' ? 0 : r * .90, trou:.42, m:blanc, contenu:'#f3efe8' });   // épaule et pas de vis, relevés sur les photos de tubes ouverts
    if (t === 'metal') {   // applicateur froid en métal, recourbé, sous un capot transparent : il reste sur le tube
      const reste = fin ? g : q; mesh(geo('cyl', r * .84, r * .84, c * .26, S), mat('#eceded', { roughness:.25 }), 0, c * .87, 0, reste); if (fin) [.79, .85, .91].forEach(y => mesh(geo('cyl', r * .88, r * .88, .0008, S), mat('#dfe1e3', { roughness:.3 }), 0, c * y, 0, g));
      const bout = une('cuillere' + fin, () => { const G = new THREE.CylinderGeometry(1, 1, 1, fin ? 28 : 8, fin ? 24 : 6), P = G.attributes.position; for (let i = 0; i < P.count; i++) { const u = .5 - P.getY(i), k = u < .3 ? .50 - .10 * u / .3 : .40 + .26 * Math.sin((u - .3) / .7 * PI * .62), w = u > .86 ? Math.sqrt(Math.max(0, 1 - ((u - .86) / .14) ** 2)) : 1; P.setXYZ(i, (P.getX(i) * k * w - .32 * u * u), P.getY(i), P.getZ(i) * k * w * (1 - .35 * u)); } G.computeVertexNormals(); G.type = 'BufferGeometry'; return G; });
      const m = mesh(bout, mat('#c9ccd0', { metalness:1, roughness:.12 }), r * .08, c * .44, 0, reste); m.scale.set(r, c * .64, r); mesh(geo('cyl', r * .94, r * .94, c, S), fresnelMat('#ffffff', .12, .6), 0, c / 2, 0, q);
    }
    // 'long' : canule fine sous le bouchon, vue dans la vidéo du soin regard
    else if (t === 'long') { if (fin) { mesh(geo('cyl', r * .96, r * .78, .004, S), blanc, 0, c - .002, 0, g); mesh(geo('cyl', r * .70, r * .67, c - .004, S), blanc, 0, (c - .004) / 2, 0, q); const n = c * .30; mesh(geo('cyl', r * .22, r * .09, n, S), blanc, 0, c - .004 - Math.min(c * .46, .0105) - n / 2 + .0004, 0, g); return; } mesh(geo('cyl', r * .96, r * .78, .004, S), blanc, 0, c - .002, 0, q); mesh(geo('cyl', r * .70, r * .67, c - .004, S), blanc, 0, (c - .004) / 2, 0, q); }
    else if (t === 'clapet') { if (fin) { g.remove(q); g.userData.parts = bouchons.charniere(g, 0, { bas:r * .95, haut:r * .985, h:c, sens:-1, m:blanc }); } else clapet(q, r * .95, r * .985, c, blanc, S, fin); }
    else { mesh(geo('cyl', r * .985, r * .93, c - .0004, S), blanc, 0, c / 2, 0, q); }
  }

  /* ---------- flacons et pots ---------- */
  /** Épaule des flacons bruns, relevée sur la photo de Silhouette Légère : hauteur, puis part de la largeur entre le col et le corps. */
  const EPAULE = [[0, 1], [.08, .995], [.17, .97], [.26, .92], [.35, .85], [.44, .76], [.54, .63], [.64, .48], [.74, .32], [.82, .19], [.89, .09], [.95, .03], [1, 0]];
  function profil(r, h, e, col, fin, galbe) {   // fond arrondi, paroi droite, épaule en quart d'ellipse, ou bombée avec un col droit (galbe)
    const P = [[0, 0], [r * .90, 0], [r * .98, r * .035], [r, r * .11]], n = fin ? 10 : 4; if (galbe) { EPAULE.forEach(([t, k], i) => { if (fin || !(i % 2)) P.push([col + (r - col) * k, h - e + e * .88 * t]); }); P.push([col, h + 1.5], [0, h + 1.5]); return P; } for (let i = 0; i <= n; i++) { const a = i / n * PI / 2; P.push([col + (r - col) * Math.cos(a), h - e + e * Math.sin(a)]); } P.push([col, h + 1.5], [0, h + 1.5]); return P;
  }
  const gommes = () => une('gommes', () => new THREE.MeshStandardMaterial({ map:textureFrom(512, 512, (x, W, H) => { x.fillStyle = '#270a10'; x.fillRect(0, 0, W, H); let n = 5; const r = () => (n = (n * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 150; i++) { const X = r() * W, Y = r() * H, q = 26 + r() * 10, g = x.createRadialGradient(X - q * .3, Y - q * .4, 2, X, Y, q); g.addColorStop(0, '#7e2a36'); g.addColorStop(.6, '#4e141e'); g.addColorStop(1, '#270a10'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, q, 0, 7); x.fill(); } }), roughness:.4, envMapIntensity:.35 }));
  /** En rayon, une seule pièce : gommes en bas, verre clair à l'épaule. La hauteur de l'image suit les points du profil, pas les millimètres. */
  const potGommes = () => une('pot gommes', () => new THREE.MeshStandardMaterial({ map:textureFrom(8, 128, (x, W, H) => { const d = x.createLinearGradient(0, H, 0, 0); [[0, '#2c0d13'], [.36, '#3a121a'], [.385, '#d8c8c8'], [1, '#ece2e1']].forEach(q => d.addColorStop(...q)); x.fillStyle = d; x.fillRect(0, 0, W, H); }), roughness:.16, envMapIntensity:.9 }));
  /** Dessus du tas : des gommes rondes roulées dans le sucre, d'environ 13 mm. */
  function tas(g, r, y) {
    const m = mat('#3b1520', { roughness:.82, envMapIntensity:.5 }), q = .0066; let n = 9; const a = () => (n = (n * 16807) % 2147483647) / 2147483647;
    [[0, 1], [.46, 5], [.82, 10]].forEach(([k, N]) => { for (let i = 0; i < N; i++) { const t = (i + a() * .35) / N * PI * 2, d = Math.min(k * r, r - q); mesh(geo('sph', q, 18, 12), m, Math.cos(t) * d, y + (a() - .55) * q * 1.1, Math.sin(t) * d, g).scale.set(1, .86, 1); } });
  }
  const gelules = () => une('gelules', () => new THREE.MeshStandardMaterial({ map:textureFrom(256, 256, (x, W, H) => { x.fillStyle = '#5a4436'; x.fillRect(0, 0, W, H); let n = 11; const r = () => (n = (n * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { x.save(); x.translate(r() * W, r() * H); x.rotate(r() * PI); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 7; x.fillStyle = i % 3 ? '#eadfca' : '#dccdb2'; x.beginPath(); x.roundRect(-24, -9, 48, 18, 9); x.fill(); x.shadowBlur = 0; x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(-17, -6, 34, 3); x.restore(); } }), roughness:.4, side:THREE.DoubleSide }));
  /** Gobelet doseur retourné sur le bouchon, vu dans les vidéos : plastique translucide et repères en creux. */
  function gobelet(q, hc, S) {
    const [bas, haut] = [20, 18.2], y0 = -11, y1 = hc / MM + 2.4, lait = une('gobelet', () => fresnelMat('#eef1f3', .16, .72, { side:THREE.DoubleSide })), H = y1 - y0;
    mesh(prof('gobelet' + hc, MM, [[bas + .9, y0], [bas + .9, y0 + 1.4], [bas, y0 + 1.8], [haut + .3, y1 - 1.6], [haut - 1, y1 - .2], [haut - 2.4, y1], [0, y1]], S), lait, 0, 0, 0, q);
    const m = mesh(new THREE.CylinderGeometry((haut + .4) * MM, (bas + .1) * MM, (H - 5) * MM, 40, 1, true, -.7, 1.4), inkMat('gobelet', 512, 512, (x, W, D) => { x.fillStyle = x.strokeStyle = 'rgba(255,255,255,.62)'; x.lineWidth = 5; x.textAlign = 'right'; x.textBaseline = 'middle'; x.font = `600 ${W * .085}px ${SANS}`; [10, 20, 30, 40, 50].forEach((v, i) => { const y = D * (.14 + i * .18); x.beginPath(); x.moveTo(W * .44, y); x.lineTo(W * .74, y); x.stroke(); x.save(); x.translate(W * .40, y); x.rotate(PI); x.textAlign = 'left'; x.fillText(v, 0, 0); x.restore(); }); }), 0, (y0 + y1) / 2 * MM, 0, q); m.renderOrder = 4;
  }
  function bouchon(g, s, h, S, fin, p) {
    const [t, ...D] = s.bouchon, [r, hc, r2, h2] = D.map(v => v * MM), blanc = mat(BLANC, { roughness:.35 }), noir = mat(NOIR, { roughness:.34, envMapIntensity:.8 }), q = G(), cap = o => { q.position.y = h; g.add(q); g.userData.parts = { type:'cap', obj:q, lift:.045, aside:.05, twist:false, ...o }; }, cyl = (a, b, H, m, y, o = q, n = S) => mesh(geo('cyl', +a.toFixed(5), +b.toFixed(5), +H.toFixed(5), n), m, 0, y + H / 2, 0, o);
    const verse = s.verse === 'pour' ? { twist:true, action:'pour', actionLabel:'Verser une dose', tilt:true, emit:new THREE.Vector3(0, h, 0), liquid:'#b8452a' } : s.verse === 'pill' ? { twist:true, action:'pill', actionLabel:s.matiere === 'gommes' ? 'Faire tomber une gomme' : 'Faire tomber une gélule', tilt:true, emit:new THREE.Vector3(0, h + .006, 0), liquid:s.matiere === 'gommes' ? '#8a2836' : '#efe2c8' } : { twist:true };
    const vu = s.matiere === 'gommes' ? gommes() : s.verse === 'pill' ? gelules() : null, verre = { ambre:'#3a1a0c', brun:'#2a1416' }[s.matiere], large = s.corps[3] / s.corps[0] > .6;   // large : pot ou pilulier, on y voit le contenu
    if (fin && /^strie|lisse|dome/.test(t)) bouchons.goulot(g, h + .0014, { r:Math.min(s.corps[3] * MM, r) * (large ? .90 : .84), h:Math.min(hc * .62, .012), trou:large ? .90 : s.verse === 'pour' ? .72 : .30, fond:large ? .15 : .4, tours:large ? 2 : 3, m:s.contenu && s.matiere === 'plein' ? mat(s.couleur, { roughness:.18 }) : verre ? mat(verre, { roughness:.14, envMapIntensity:.9 }) : large ? fresnelMat('#ffffff', .12, .6) : blanc, contenu:s.matiere === 'gommes' ? fresnelMat('#ffffff', .02, .2) : vu || s.contenu || (s.verse === 'pour' ? '#7a2c1c' : '#8c857d') });
    if (/^strie|lisseNoir/.test(t)) { cap(verse); if (t === 'strieJupe') { cyl(r, r, hc * .20, noir, 0); if (fin) { mesh(ribbedCyl(r * .985, hc * .70, 72), noir, 0, hc * .57, 0, q); mesh(geo('cyl', r * 1.0015, r * 1.0015, .0005, S, 1, true), mat('#050506', { roughness:.8 }), 0, hc * .21, 0, q); } else cyl(r * .985, r * .985, hc * .72, noir, hc * .2); cyl(r * .93, r * .985, hc * .08, noir, hc * .92); } else if (t === 'strie') { cyl(r * .985, r, hc * .32, noir, 0); if (fin) { mesh(ribbedCyl(r * .965, hc * .60, 72), noir, 0, hc * .62, 0, q); mesh(geo('cyl', r * 1.0015, r * 1.0015, .0005, S, 1, true), mat('#050506', { roughness:.8 }), 0, hc * .17, 0, q); } else cyl(r * .975, r * .975, hc * .60, noir, hc * .32); cyl(r * .9, r * .975, hc * .08, noir, hc * .92); if (fin && s.gobelet) gobelet(q, hc, S); }
      else { cyl(r, r, hc * .94, noir, 0); cyl(r * .965, r, hc * .06, noir, hc * .94); if (fin) mesh(geo('cyl', r * 1.0015, r * 1.0015, .0005, S, 1, true), mat('#050506', { roughness:.8 }), 0, hc * .22, 0, q); } }
    else if (t === 'lisse') { cap({}); cyl(r * .985, r, hc, blanc, 0); }
    else if (t === 'dome') { cap({}); mesh(prof(`dome${r}${hc}`, 1, [[0, 0], [r, 0], [r, hc * .72], [r * .95, hc * .84], [r * .78, hc * .94], [r * .45, hc * .99], [0, hc]], S), blanc, 0, 0, 0, q); }
    else if (t === 'clapet') { if (fin) g.userData.parts = bouchons.charniere(g, h, { bas:r, haut:r, h:hc, m:blanc }); else { cap({ twist:true }); clapet(q, r, r, hc, blanc, S, fin); } }
    else if (t === 'pompe') { cyl(r, r, hc, blanc, h, g); cyl(r * .42, r * .42, .007, blanc, h + hc, g); cyl(r * .95, r * .9, .008, blanc, h + hc + .006, g); const b = mesh(geo('box', .024, .0062, .0095), blanc, -.018, h + hc + .0105, 0, g); b.rotation.z = -.10; }
    else if (t === 'pipette') { cap({ action:'drop', actionLabel:'Presser la pipette', liquid:'#f0c890' }); g.userData.parts.emitObj = q; g.userData.parts.emit = new THREE.Vector3(0, -.045, 0); cyl(r, r, hc, mat('#cfd2d6', { metalness:1, roughness:.17 }), 0); const b = G(); b.position.y = hc; q.add(b); mesh(prof('pip', 1, [[0, 0], [.0062, 0], [.0062, .002], [.0055, .003], [.0053, .013], [.0045, .018], [.0025, .021], [0, .0215]], fin ? 32 : 10), fin && s.poire === 'claire' ? fresnelMat('#eef1f0', .22, .8) : mat('#eef0f1', { roughness:.12, envMapIntensity:1.1 }), 0, 0, 0, b); g.userData.parts.squeeze = b; if (fin) cyl(.003, .002, .045, fresnelMat('#ffffff', .2, .8), -.045, q, 10); }
    else {   // brume : bague blanche et surbouchon translucide ; spray : bague et gâchette
      const br = t === 'brume', a = br ? r2 : r * .70, H = br ? h2 : .025, em = new THREE.Vector3(0, h + hc + H * .55, a * .5); cyl(r, r, hc, blanc, h, g); if (br) { cyl(a * .93, a * .94, H * .31, blanc, h + hc, g); cyl(a * .66, a * .68, H * .56, blanc, h + hc + H * .31, g); if (fin) mesh(geo('sph', .0013, 14, 10), mat('#8d9092', { roughness:.7 }), 0, h + hc + H * .74, a * .665, g).scale.z = .35; } else { cyl(a * .62, a * .74, H * .34, blanc, h + hc, g); cyl(a * .46, a * .46, H * .36, blanc, h + hc + H * .34, g); } q.position.y = h + hc; g.add(q); if (br && fin) mesh(prof('coiffe' + a, 1, [[a, 0], [a * .975, H * .93], [a * .94, H * .985], [a * .86, H], [0, H]], S), fresnelMat('#f7f8f9', .34, .86, { roughness:.35 }), 0, 0, 0, q); else cyl(a * .97, a, H, fresnelMat('#f7f8f9', br ? .5 : .38, .85), 0);
      g.userData.parts = { type:'cap', obj:q, lift:.045, aside:.05, twist:false, action:'spray', actionLabel:/Sérum|Fluide/.test(p.name) ? 'Presser la pompe' : 'Vaporiser', emit:em };
    }
  }
  const autour = (r, h, demi, fin) => { const q = fin ? r + .00025 : r * 1.018; return new THREE.CylinderGeometry(q, q, h, fin ? 72 : 10, 1, true, -demi, demi * 2); };   // en rayon, un peu plus large : les facettes du flacon ne percent pas l'étiquette
  function flacon(g, p, s, fin) {
    const [R, H, E, C] = s.corps, r = R * MM, h = H * MM, S = fin ? 56 : 14, cle = `ct${s.corps}${fin}`, corps = (m, k = 1) => mesh(prof(cle, MM, profil(R, H, E, C, fin, s.matiere === 'ambre'), S), m, 0, 0, 0, g).scale.set(k, k, k), c = s.couleur || '#ffffff';
    if (s.matiere === 'ambre') { if (fin) { corps(liquidMat('#220c05', .97)); corps(fresnelMat('#ffffff', .03, .42), 1.003); } else corps(mat('#24100a', { roughness:.1, envMapIntensity:1 })); }   // verre brun presque noir, qui s'éclaire au centre else if (s.matiere === 'brun') corps(mat('#2a1416', { roughness:.12, envMapIntensity:.9 }));
    else if (s.matiere === 'gommes') {   // pot transparent : le tas de gommes s'arrête sous l'épaule, vu dans les vidéos de la marque
      if (!fin) corps(potGommes());
      else { const q = r * .94, bas = h * .025, haut = h * .70; mesh(geo('cyl', +q.toFixed(5), +(q * .97).toFixed(5), +(haut - bas).toFixed(5), S), gommes(), 0, (bas + haut) / 2, 0, g); tas(g, q, haut); corps(fresnelMat('#f6eeee', .07, .55)); }
    }
    else if (s.matiere === 'plein') corps(mat(c, { roughness:.35 })); else if (s.matiere === 'givre' && fin && s.plein) { mesh(geo('cyl', +(r * .92).toFixed(5), +(r * .90).toFixed(5), +(h * (s.plein - .05)).toFixed(5), S), mat(c, { roughness:.4, envMapIntensity:.5 }), 0, h * (s.plein + .05) / 2, 0, g); corps(une('givre', () => new THREE.MeshStandardMaterial({ color:'#f4f2e2', roughness:.62, envMapIntensity:.8, transparent:true, opacity:.6, depthWrite:false }))); }   // dépoli : le soin et son niveau se devinent derrière une peau laiteuse
    else if (s.matiere === 'givre') corps(mat(c, { roughness:.55, envMapIntensity:.7 }));
    else { const jus = (a, b, k, o) => mesh(geo('cyl', +(r * .955).toFixed(5), +(r * .955).toFixed(5), +((b - a) * h).toFixed(5), S), liquidMat(k, o), 0, (a + b) / 2 * h, 0, g); if (s.phase) { jus(.03, s.phase[1], s.phase[0], .85); jus(s.phase[1], s.plein, c, .30); } else jus(.03, s.plein, c, new THREE.Color(c).getHSL({}).s > .5 ? .92 : .45); corps(fresnelMat('#ffffff', .05, .5)); }
    const [a, b] = s.imprime, demi = fin ? PI : 1.5, w = R * 2 * demi, V = R * 1.76, ouvert = s.eden?.ouvert, o = etiquette(p, s, w, b - a, V, fin, false, s.phase ? melange(c, s.phase[0], .35) : c, ouvert), y = [a, b].map(v => v * MM);
    const m = mesh(uvPart(autour(r, y[1] - y[0], demi, fin), o), o.m, 0, (y[0] + y[1]) / 2, 0, g); m.renderOrder = ouvert && fin ? 3 : 0; bouchon(g, s, h, S, fin, p);
  }
  /** Gel douche 2en1 des Senteurs Gourmandes (240 ml) : silhouette et couleurs relevées sur sa photo, en pixels ; l'échelle vient de la contenance.
      Le plastique rouge laisse passer la lumière : clair à l'épaule, profond au pied, et l'envers de l'étiquette se devine à travers le gel. */
  function gel(g, p, s, fin) {
    const K = 1.696e-4, S = fin ? 72 : 18, R = 163, H = 664, C = (cle, P, m, y, o) => mesh(prof('gel' + cle, K, P, S), m, 0, y * K, 0, o), epaule = [[163, 520], [162, 540], [159.5, 556], [155, 572], [149, 588], [141, 604], [130, 622], [117, 639], [101, 655], [86, 664]].filter((_, i) => fin || i % 3 === 0);
    const corps = [[0, 6], [96, 6], [104, 0], [122, 0], [138, 3], [152, 11], [160, 25], [163, 46], ...epaule, [84, 666], [0, 666]], lumiere = une('gel lumiere', () => textureFrom(8, 512, (x, W, h) => { const d = x.createLinearGradient(0, h, 0, 0); [[0, '#3a0207'], [.04, '#5c0309'], [.10, '#7c070d'], [.30, '#8e0c10'], [.62, '#b9161a'], [.72, '#dd2f27'], [.80, '#ee4a38'], [.88, '#e33a30'], [.94, '#bd141d'], [.985, '#6d060d'], [1, '#4a0409']].forEach(q => d.addColorStop(...q)); x.fillStyle = d; x.fillRect(0, 0, W, h); }));
    const matiere = une('gel matiere' + fin, () => { const a = liquidMat('#ffffff', fin ? .76 : 1), m = new THREE.MeshStandardMaterial({ map:lumiere, emissiveMap:lumiere, emissive:'#ffffff', emissiveIntensity:.26, roughness:.16, envMapIntensity:.4, transparent:fin, opacity:a.opacity }); m.onBeforeCompile = (q, r) => { a.onBeforeCompile(q, r); q.fragmentShader = q.fragmentShader.replace('diffuse * .55 + .12', 'vec3(.40, .07, .09)'); }; m.customProgramCacheKey = () => 'gel';   // plus de matière à traverser sur les côtés : le rouge y fonce
      m.userData.ro = 1; return m; });
    const G0 = une('gel corps' + fin, () => { const q = prof('gelcorps', K, corps, S).clone(), P = q.attributes.position, U = q.attributes.uv; for (let i = 0; i < P.count; i++) U.setY(i, P.getY(i) / (H * K)); q.type = 'BufferGeometry'; return q; }); mesh(G0, matiere, 0, 0, 0, g);
    if (fin) C('peau', corps.map(([r, y]) => [r && r + 1.2, y]), fresnelMat('#ffb9a8', .02, .42), 0, g);
    // étiquette : la face devant, puis un volet blanc qui file vers la droite ; le côté gauche reste nu, comme sur la photo
    const [y0, y1] = [106, 475], demi = .888, tour = 3.55, r = (fin ? 164.6 : 167) * K, h = (y1 - y0) * K, part = 2 * demi / tour, dessin = (x, W, h) => { x.fillStyle = '#f5f4f1'; x.fillRect(0, 0, W, h); const l = W * part; if (!faces.peindre(x, l, h, p.ref)) gelDouche(x, l, h, l * .95); };
    const o = une('gel etiquette' + fin, () => fin ? { m:new THREE.MeshStandardMaterial({ map:faces.texture(1808, 1148, p.ref, dessin), roughness:.5, envMapIntensity:.35 }), u0:0, u1:1, v0:0, v1:1 } : atlasPart(220, 140, dessin));
    mesh(uvPart(new THREE.CylinderGeometry(r, r, h, fin ? 64 : 14, 1, true, -demi, tour), o), o.m, 0, (y0 + y1) / 2 * K, 0, g);
    if (fin) mesh(new THREE.CylinderGeometry(162 * K, 162 * K, h, 48, 1, true, -demi, tour), une('gel envers', () => new THREE.MeshStandardMaterial({ color:'#f0a79c', roughness:.8, side:THREE.BackSide, envMapIntensity:.2 })), 0, (y0 + y1) / 2 * K, 0, g);
    // bouchon noir brillant, à peine conique, à l'arête bien arrondie
    const noir = mat('#0b0a0b', { roughness:.2, envMapIntensity:.55 }), q = G(), arete = []; for (let i = 0; i <= (fin ? 10 : 3); i++) { const a = i / (fin ? 10 : 3) * PI / 2; arete.push([58 + 24.5 * Math.cos(a), 151 + 24.5 * Math.sin(a)]); }
    q.position.y = (H + .8) * K; g.add(q); C('bouchon', [[0, 0], [83, 0], [84.4, 1.6], [84.4, 40], ...arete, [30, 177.4], [0, 178]], noir, 0, q);
    if (fin) bouchons.goulot(g, H * K, { r:66 * K, h:.0125, trou:.62, m:mat('#8f0d13', { roughness:.18, envMapIntensity:.7 }), contenu:'#5a0408' });
    g.userData.parts = { type:'cap', obj:q, lift:.045, aside:.05, twist:true }; g.userData.pose = -.12;
  }
  function eau(g, p, s, fin) {   // L'Eau Énergisante : verre épais, courbes blanches et dorées, bouchon boule
    const [R, H] = s.corps, r = R * MM, h = H * MM, S = fin ? 56 : 14, metal = mat('#d4d6d9', { metalness:.95, roughness:.18 }), cyl = (a, b, y, m, q = g) => mesh(geo('cyl', +a.toFixed(5), +a.toFixed(5), +b.toFixed(5), S), m, 0, y + b / 2, 0, q);
    cyl(r * .93, h - .016, .012, liquidMat(s.couleur, .62)); cyl(r * .93, .010, .001, fresnelMat('#ffffff', .22, .8)); mesh(prof('eau' + fin, MM, profil(R, H, 1.6, 8, fin), S), fresnelMat('#ffffff', .06, .6), 0, 0, 0, g);
    const demi = fin ? PI : 1.5, dessin = (x, W, D) => { const V = W * 1.92 / (demi * 2), X = W / 2, u = V / 100; eden(x, X, D * .10, 70 * u, 'rgba(255,255,255,.95)'); texte(x, 'L’EAU', X, D * .27, 10 * u, { encre:'#fff', poids:600, espace:.06 }); texte(x, 'ÉNERGISANTE', X, D * .34, 9.4 * u, { encre:'#fff', poids:600, espace:.06, max:78 * u }); for (let i = 0; i < 9; i++) { x.strokeStyle = i % 3 === 1 ? '#d9b35c' : 'rgba(255,255,255,.95)'; x.lineWidth = (i % 3 === 1 ? 1 : .7) * u; x.beginPath(); x.ellipse(X + 22 * u, D * .80, (12 + i * 9) * u, (15 + i * 5.4) * u, -.28 - i * .02, 1.9, 5.6); x.stroke(); } };
    if (fin) { const w = R * 2 * PI, D = H - 14; const m = mesh(new THREE.CylinderGeometry(r + .0002, r + .0002, D * MM, 72, 1, true, -PI, PI * 2), inkMat('eau' + p.ref, 2048, Math.round(2048 * D / w), dessin), 0, (14 + D / 2) * MM, 0, g); m.renderOrder = 3; }
    cyl(.0085, .004, h, metal); cyl(.0062, .009, h + .004, metal); const q = G(); q.position.y = h + .001; g.add(q); const b = mesh(geo('sph', r * .68, S, 14), fresnelMat('#ffffff', .16, .75), 0, r * .60, 0, q); b.scale.y = .92; g.userData.parts = { type:'cap', obj:q, lift:.045, aside:.05, twist:false, action:'spray', actionLabel:'Vaporiser', emit:new THREE.Vector3(0, h + .011, .007) };
  }
  function roll(g, p, s, fin) {
    const [R, H] = s.corps, r = R * MM, h = H * MM, S = fin ? 40 : 12, ambre = mat('#7d430f', { roughness:.12, envMapIntensity:1 }); mesh(prof('roll' + fin, MM, profil(R, H, 2, 5, fin), S), ambre, 0, 0, 0, g);
    const demi = fin ? PI * .92 : 1.5, D = H * .76, w = R * 2 * demi, o = etiquette(p, s, w, D, R * 1.9, fin, false, s.roll.fond); mesh(uvPart(autour(r, D * MM, demi, fin), o), o.m, 0, (9 + D / 2) * MM, 0, g);
    const bille = mesh(geo('sph', .0046, 14, 10), mat('#dfe2e6', { metalness:.9, roughness:.12 }), 0, h + .001, 0, g), q = G(); q.position.y = h - .001; g.add(q); mesh(geo('cyl', r * 1.0, r * 1.03, s.bouchon * MM, S), mat(NOIR, { roughness:.3, envMapIntensity:.8 }), 0, s.bouchon * MM / 2, 0, q); g.userData.parts = { type:'cap', obj:q, lift:.045, aside:.03, twist:false, action:'roll', actionLabel:'Faire rouler la bille', ball:bille };
  }

  /* ---------- accessoires ---------- */
  const vertical = (cle, w, h, encre, sous) => inkMat(cle, 256, Math.round(256 * h / w), (x, W, H) => { x.translate(W * (sous ? .40 : .5), H / 2); x.rotate(-PI / 2); texte(x, 'PHYSIOMINS', 0, 0, W * .44, { encre, poids:700, police:DIDOT, espace:.12, max:H * .96 }); if (sous) texte(x, sous, 0, W * .36, W * .17, { encre, poids:400, max:H * .62 }); });
  function gourde(g, p, s, fin) {   // bouteille en verre dans sa housse noire, dragonne et bouchon d'acier
    const S = fin ? 48 : 14, housse = mat('#19191b', { roughness:.95 }), acier = mat('#c9ccd0', { metalness:.95, roughness:.24 }); mesh(prof('gh', MM, [[0, 0], [27, 0], [30, 2], [31, 6], [31.5, 60], [31.5, 128], [30.6, 131], [29, 131]], S), housse, 0, 0, 0, g); if (fin) mesh(geo('cyl', .0319, .0319, .003, S, 1, true), mat('#0c0c0d', { roughness:1 }), 0, .1275, 0, g);
    mesh(prof('gv' + fin, MM, [[28, 126], [28, 140], [27, 146], [23, 152], [18, 157], [17, 161], [17, 166]], S), fresnelMat('#e9f0f0', .18, .75), 0, 0, 0, g); const q = G(); q.position.y = .162; g.add(q); mesh(prof('gb', MM, [[0, 0], [18.6, 0], [19, 1], [19, 19], [18, 21], [0, 21]], S), acier, 0, 0, 0, q); g.userData.parts = { type:'cap', obj:q, lift:.045, aside:.05, twist:true };
    const c = new THREE.CatmullRomCurve3([[-.030, .128, 0], [-.036, .134, .002], [-.042, .10, .004], [-.045, .06, .004], [-.040, .046, .002], [-.036, .062, 0], [-.034, .10, 0], [-.031, .126, 0]].map(v => new THREE.Vector3(...v))), t = une('gd' + fin, () => { const k = new THREE.TubeGeometry(c, fin ? 60 : 14, .0011, fin ? 8 : 4); k.type = 'BufferGeometry'; return k; }); mesh(t, mat('#b9bbbf', { roughness:.7 }), 0, 0, 0, g); mesh(geo('box', .006, .012, .005), housse, -.036, .134, .002, g);
    mesh(geo('plane', .026, .096), vertical('gourde', 26, 96, '#f2f0ec', 'LE POUVOIR D’ÊTRE SOI'), 0, .064, .0322, g);
  }
  function shaker(g, p, s, fin) {   // gobelet évasé translucide, couvercle à bec bombé
    const S = fin ? 56 : 16, lait = mat('#f4f5f5', { roughness:.35, envMapIntensity:.8 }); mesh(prof('shk', MM, [[0, 0], [29, 0], [31, 2], [32, 6], [40, 126], ...(fin ? [[38.6, 126.2], [30.4, 8], [0, 7]] : [[0, 126]])], S), lait, 0, 0, 0, g); const q = G(); q.position.y = .126; g.add(q);
    mesh(prof('shc' + fin, MM, [[0, 0], [43, 0], [43.6, 1], [43.6, 14], [42.5, 15.5], [39.5, 16], [38.5, 18], [37, 30], [33, 39], [25, 45], [13, 48], [0, 48.6]], S), lait, 0, 0, 0, q); if (fin) { const b = mesh(geo('sph', .030, 32, 14), mat('#fbfbfb', { roughness:.3 }), .006, .030, 0, q); b.scale.set(1.02, .66, .86); b.rotation.z = -.35; mesh(geo('cyl', .0437, .0437, .0006, S, 1, true), mat('#dcdedf', { roughness:.6 }), 0, .007, 0, q); }
    g.userData.parts = { type:'cap', obj:q, lift:.045, aside:.06, twist:true, sansGoulot:true }; const o = mesh(geo('plane', .021, .082), vertical('shaker', 21, 82, '#1b1b1d'), 0, .062, .0372, g); o.rotation.x = .067;
  }

  const FORMES = { tube, flacon, gel, eau, roll, gourde, shaker };
  return {
    /** Construit le produit s'il est décrit dans contenants.json. Renvoie false sinon : l'appelant garde sa forme générique. */
    construire(g, p, fin) { const s = p.ref && produits[p.ref]; if (!s || !FORMES[s.type]) return false; FORMES[s.type](g, p, s, fin); return true; },
    /** Face d'un étui en carton. Renvoie false si l'étui n'est pas décrit. */
    /** Base illuminatrice Glow + de Jozz (31 ml) : proportions et couleurs relevées sur ses deux photos, impression reprise de son étui. */
    baseGlow(g, fin) {
      const K = 1.95e-4, S = fin ? 72 : 20, C = (cle, P, m, y, o) => mesh(prof('glow+' + cle, K, P, S), m, 0, y * K, 0, o);
      const lait = une('glow+', () => new THREE.MeshStandardMaterial({ roughness:.42, envMapIntensity:.55, map:textureFrom(8, 512, (x, W, H) => { const d = x.createLinearGradient(0, 0, 0, H); [[0, '#cdb2a6'], [.07, '#dcc4b3'], [.2, '#e6d0bf'], [.76, '#e6d1c2'], [.86, '#d8c4bf'], [.92, '#cbbdc4'], [1, '#c6bbc4']].forEach(q => d.addColorStop(...q)); x.fillStyle = d; x.fillRect(0, 0, W, H); }) }));   // le lait rosé, puis le verre épais du fond, lilas
      const corps = une('glow+' + fin, () => { const G = prof('glow+corps', K, [[0, 1], [66, 1], [80, 4], [88, 12], [91.6, 26], [92.4, 44], [92.4, 262], [90.5, 272], [85, 279], [76, 282], [0, 282]], S).clone(), P = G.attributes.position, U = G.attributes.uv; for (let i = 0; i < P.count; i++) U.setY(i, P.getY(i) / (282 * K)); G.type = 'BufferGeometry'; return G; });
      mesh(corps, lait, 0, 0, 0, g); if (fin) C('verre', [[0, 0], [66, 0], [81, 3], [90, 11], [93.6, 25], [94, 44], [94, 264], [92, 274], [86, 281], [78, 284], [0, 284]], fresnelMat('#cfc3d2', .05, .62, { roughness:.5 }), 0, g);
      const r = (fin ? 94.5 : 96.5) * K, h = 217.6 * K, encre = une('glow+encre' + fin, () => { const m = new THREE.MeshStandardMaterial({ map:faces.texture(fin ? 900 : 130, fin ? 1149 : 166, 'glowplus', (x, W, H) => faces.peindre(x, W, H, 'glowplus'), fin), transparent:true, depthWrite:false, metalness:.45, roughness:.3, envMapIntensity:.9 }); m.userData.ro = 5; return m; });
      if (faces.infos('glowplus')) mesh(new THREE.CylinderGeometry(r, r, h, fin ? 48 : 12, 1, true, -.9, 1.8), encre, 0, 142 * K, 0, g);
      const q = G(); q.position.y = 284 * K; g.add(q); C('bague', [[0, 0], [84, 0], [85.8, 1.6], [85.8, 76], [84, 78.5], [0, 79]], mat('#ecdcae', { metalness:1, roughness:.13, envMapIntensity:1.05 }), 0, q);
      const poire = [[34.5, 0], [34.3, 5], [32.6, 13], [29.6, 22], [27.6, 31], [27, 40], [27, 80]]; for (let i = 1; i <= 8; i++) { const a = i / 8 * PI / 2; poire.push([27 * Math.cos(a), 80 + 27 * Math.sin(a)]); }
      const p = G(); p.position.y = 79 * K; q.add(p); C('poire', poire, mat('#f7f5f0', { roughness:.42 }), 0, p);
      if (fin) { C('tube', [[0, -232], [5, -232], [7, -226], [9, -206], [13, -196], [13, 0]], fresnelMat('#ffffff', .16, .8), 0, q); C('goutte', [[0, -230], [4, -230], [5.6, -224], [7.6, -205], [11.4, -195], [11.4, -90], [0, -89]], mat('#e9d3c6', { roughness:.35 }), 0, q); }
      g.userData.parts = { type:'cap', obj:q, lift:.062, aside:.055, twist:false, action:'drop', actionLabel:'Presser la pipette', emitObj:q, emit:new THREE.Vector3(0, -234 * K, 0), squeeze:p, liquid:'#ecd0c6' }; g.userData.pose = -.2;   // étiquette de face à l'ouverture de la fiche
    },
    etui(x, W, H, p) { const s = p.ref && produits[p.ref]; if (!s || s.type) return false; if (faces.peindre(x, W, H, p.ref)) return true; if (s.infusion) infusion(x, W, H, s.infusion); else dessiner(x, W, H, W * .96, p, s); return true; },
    parfum,
    /** Mot de la marque imprimé sur le verre, pour les parfums à étiquette blanche. null pour les autres. */
    marqueSurVerre:p => etiquettesBlanches[p.ref] ? marqueParfum() : null,
    fond(p) { const s = produits[p.ref]; return s && !s.type ? s.infusion ? '#f1f0ee' : s.physio.fond : null; }
  };
}
