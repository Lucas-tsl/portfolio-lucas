// Casque et micro choisis dans les paramètres : liste des appareils branchés, sortie du son, ouverture du micro, tests.
// Rien n'est enregistré ni envoyé : le test du micro est gardé en mémoire le temps d'être réécouté.

export const NEUF = { micId: '', micNom: '', sortieId: '', sortieNom: '', micGain: 1, micBruit: true, micEcho: true };
const DUREE = 4, FACTICES = ['', 'default', 'communications'];   // Chrome répète l'appareil par défaut sous ces identifiants

/** Appareils d'un genre ('audioinput' ou 'audiooutput'), sans doublon. Vide tant que le navigateur cache les noms. */
export function trier(tous, genre) {
  const vus = new Set(FACTICES);
  return tous.filter((d) => d.kind === genre && d.label && !vus.has(d.deviceId) && vus.add(d.deviceId)).map((d) => ({ id: d.deviceId, nom: d.label }));
}
/** Demande faite au navigateur. `exact` : avec `ideal`, Chrome garde le micro par défaut. */
export function contraintes(r) {
  return { echoCancellation: r.micEcho, noiseSuppression: r.micBruit, autoGainControl: true, ...(r.micId ? { deviceId: { exact: r.micId } } : {}) };
}
/** Ouvre le micro choisi, ou celui par défaut s'il est débranché. */
export async function demander(M, r, plus = {}) {
  try { return await M.getUserMedia({ audio: { ...contraintes(r), ...plus } }); }
  catch (e) { if (!r.micId || e?.name === 'NotAllowedError') throw e; return M.getUserMedia({ audio: { ...contraintes({ ...r, micId: '' }), ...plus } }); }
}
/** Choix proposés : l'appareil par défaut, ceux branchés, et celui enregistré même s'il manque. `connu` : les noms ont été lus. */
export function choix(liste, id, nom, connu) {
  const manque = id && !liste.some((d) => d.id === id);
  return [{ id: '', nom: 'Par défaut' }, ...liste, ...(manque ? [{ id, nom: connu ? `${nom} (débranché)` : nom }] : [])];
}

/** `AU` : { ctx, out, master }, `out` recevant tout le son du jeu. `direct()` : flux du micro déjà ouvert, ou null.
 *  `enJeu()` : faux sur l'écran d'accueil, où l'ambiance ne doit pas démarrer après un test.
 *  `prive(oui)` : coupe la voix de proximité. `rouvrir()` : le micro ouvert doit changer. */
export function creerAppareils({ AU, settings, sauver, demarrer, enJeu, direct, prive, rouvrir, esc, avertir }) {
  const M = navigator.mediaDevices, micPossible = !!M?.getUserMedia;
  const parContexte = !!window.AudioContext?.prototype.setSinkId, parElement = !!window.HTMLMediaElement?.prototype.setSinkId, sortiePossible = parContexte || parElement;
  let micros = [], sorties = [], actuelle = '', relais = null, file = Promise.resolve(), essai = null, attente = 0;

  /* ---------- Liste ---------- */
  async function lister() {
    if (!M?.enumerateDevices) return;
    const tous = await M.enumerateDevices().catch(() => []);
    // Firefox et Safari cachent de nouveau les noms une fois le micro fermé : on garde ceux déjà lus
    if (tous.some((d) => d.kind === 'audioinput' && d.label)) { micros = trier(tous, 'audioinput'); sorties = trier(tous, 'audiooutput'); }
    peindre();
  }
  const connus = () => micros.length > 0;
  const liste = (cle, nom, L, id, sauve) => `<label class="srow"><span>${nom}</span><select data-s="${cle}">${choix(L, id, sauve, connus()).map((d) => `<option value="${esc(d.id)}" ${d.id === id ? 'selected' : ''}>${esc(d.nom)}</option>`).join('')}</select></label>`;
  function peindre() {
    const blocs = {
      acces: !micPossible ? '<p class="note">Ce navigateur ne donne pas accès au micro ici.</p>'
        : connus() ? '' : '<div class="apAcces"><p>Pour lister vos appareils, le navigateur demande l’accès au micro. Il est refermé aussitôt.</p><button type="button" class="mini" data-ap="autoriser">Afficher mes appareils</button></div>',
      casque: !sortiePossible ? '<p class="note">Ce navigateur ne permet pas de choisir le casque : changez la sortie du son dans les réglages de votre appareil.</p>'
        : liste('sortieId', 'Casque ou haut-parleurs', sorties, settings.sortieId, settings.sortieNom) + (M?.selectAudioOutput ? '<div class="apTest"><button type="button" class="mini" data-ap="autreSortie">Choisir un autre casque</button></div>' : ''),
      micro: micPossible ? liste('micId', 'Micro utilisé', micros, settings.micId, settings.micNom) : '',
    };
    document.querySelectorAll('[data-appareils]').forEach((e) => { const h = blocs[e.dataset.appareils]; if (e.apHtml !== h) { e.apHtml = h; e.innerHTML = h; } });
  }
  const dire = (ou, texte) => document.querySelectorAll(`[data-ap-dit="${ou}"]`).forEach((e) => { e.textContent = texte; });
  const erreur = (e) => e?.name === 'NotAllowedError' ? 'Micro refusé : autorisez-le dans les réglages du navigateur.' : e?.name === 'NotFoundError' ? 'Aucun micro trouvé.' : 'Le micro ne répond pas : une autre application l’utilise peut-être.';

  /* ---------- Sortie du son ---------- */
  async function poser(id) {
    if (parContexte) return AU.ctx.setSinkId(id);
    // Sans AudioContext.setSinkId (Firefox) : le son passe par une balise audio, qui sait changer de sortie
    if (!id) { AU.out.disconnect(); AU.out.connect(AU.ctx.destination); relais?.balise.pause(); return; }
    if (!relais) { const noeud = AU.ctx.createMediaStreamDestination(), balise = new Audio(); balise.srcObject = noeud.stream; relais = { noeud, balise }; }
    await relais.balise.setSinkId(id); await relais.balise.play();
    AU.out.disconnect(); AU.out.connect(relais.noeud);
  }
  /** Applique la sortie choisie, ou celle par défaut si elle est débranchée ou interdite. Renvoie false si le choix n'a pas pu être suivi. */
  function brancher() {
    return file = file.then(async () => {
      if (!AU.ctx || !sortiePossible) return true;
      const id = settings.sortieId, absent = connus() && sorties.length && !sorties.some((d) => d.id === id), voulu = absent ? '' : id;
      if (voulu === actuelle) return voulu === id;
      try { await poser(voulu); actuelle = voulu; return voulu === id; }
      catch { if (actuelle) { await poser('').catch(() => {}); actuelle = ''; } return false; }
    });
  }
  // Une vidéo de marque lue avec son propre son suit le même casque
  document.addEventListener('play', (e) => { if (parElement && settings.sortieId) e.target.setSinkId?.(settings.sortieId).catch(() => {}); }, true);

  /* ---------- Micro ---------- */
  /** Ouvre le micro choisi. `flux` : le son à envoyer, volume réglé ; `volume(v)` renvoie false s'il faut rouvrir pour le changer. */
  async function ouvrir() {
    const brut = await demander(M, settings), piste = brut.getAudioTracks()[0]; lister().then(brancher);
    let flux = brut, ctx = null, gain = null;
    if (settings.micGain !== 1) {   // à 100 %, le son du micro part tel quel. Contexte à part : celui du jeu s'arrête quand l'onglet est caché
      ctx = new AudioContext(); gain = ctx.createGain(); const sortie = ctx.createMediaStreamDestination();
      gain.gain.value = settings.micGain; ctx.createMediaStreamSource(brut).connect(gain).connect(sortie); ctx.resume().catch(() => {}); flux = sortie.stream;
    }
    return { flux, piste, id: settings.micId, volume(v) { if (!gain) return false; gain.gain.setTargetAtTime(v, ctx.currentTime, .05); return true; },
      fermer() { piste.onended = null; for (const f of new Set([brut, flux])) f.getTracks().forEach((t) => t.stop()); ctx?.close().catch(() => {}); } };
  }
  async function autoriser() { try { const p = await ouvrir(); await lister(); p.fermer(); dire('micro', ''); } catch (e) { dire('micro', erreur(e)); } }

  /* ---------- Tests ---------- */
  /** Coupe l'ambiance pendant un test, puis la remet. */
  const calme = (oui) => AU.master.gain.setTargetAtTime(oui || !settings.sound ? 0 : settings.volume, AU.ctx.currentTime, .05);
  const bouton = (oui) => document.querySelectorAll('[data-ap="essaiMicro"]').forEach((b) => { b.textContent = oui ? 'Arrêter le test' : 'Tester le micro'; });
  const jauge = (n) => document.querySelectorAll('.apNiveau').forEach((e) => e.style.setProperty('--n', Math.min(1, n * 6).toFixed(2)));
  /** Lance un test ; `T.arrete` devient vrai si l'on en lance un autre, si l'on arrête ou si l'on quitte les paramètres. */
  async function tester(ou, b, jouer) {
    arreter(); demarrer(); if (!AU.ctx) return;
    const T = essai = { arrete: false, fins: [] }, garde = setInterval(() => { if (!b.getClientRects().length) T.stop(); }, 200);
    T.stop = () => { if (T.arrete) return; T.arrete = true; clearInterval(garde); T.fins.forEach((f) => f()); if (essai === T) { essai = null; calme(false); if (!enJeu()) AU.ctx.suspend(); } dire(ou, ''); };
    T.pause = (s) => new Promise((ok) => { const t = setTimeout(ok, s * 1000); T.fins.push(() => { clearTimeout(t); ok(); }); });
    calme(true); const fin = await jouer(T).catch(erreur); if (T.arrete) return; T.stop(); dire(ou, fin || '');
  }
  function arreter() { essai?.stop(); }

  const essaiCasque = (b) => tester('casque', b, async (T) => {
    const suivi = await brancher(), c = AU.ctx;
    for (const [cote, mot, f] of [[-1, 'Oreille gauche', 523], [1, 'Oreille droite', 659]]) {
      if (T.arrete) return ''; dire('casque', mot);
      const o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(), t = c.currentTime + .05; o.frequency.value = f; p.pan.value = cote;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(settings.volume * .5, t + .04); g.gain.exponentialRampToValueAtTime(.0001, t + .85);
      o.connect(g).connect(p).connect(AU.out); o.start(t); o.stop(t + .9); T.fins.push(() => { p.disconnect(); }); await T.pause(1);
    }
    return !suivi ? 'Ce casque n’est pas disponible : le son sort par l’appareil par défaut.' : settings.volume ? 'Rien entendu ? Choisissez un autre appareil.' : 'Le volume général est à zéro.';
  });

  const essaiMicro = (b) => essai?.micro ? arreter() : tester('micro', b, async (T) => {
    T.micro = true; bouton(true); prive(true); T.fins.push(() => { bouton(false); jauge(0); prive(false); });
    // Micro déjà ouvert : on en prend une copie, car l'ouvrir deux fois le coupe sur iPhone
    const ouvert = direct(), prise = ouvert ? null : await ouvrir(), flux = ouvert ? new MediaStream(ouvert.getAudioTracks().map((t) => { const k = t.clone(); k.enabled = true; return k; })) : prise.flux;
    const fermer = () => { if (prise) prise.fermer(); else flux.getTracks().forEach((t) => t.stop()); };
    if (T.arrete) { fermer(); return ''; }
    const c = AU.ctx, source = c.createMediaStreamSource(flux), an = c.createAnalyser(), S = new Float32Array(an.fftSize = 2048); source.connect(an); let fort = 0;
    const lire = setInterval(() => { an.getFloatTimeDomainData(S); const n = Math.sqrt(S.reduce((s, v) => s + v * v, 0) / S.length); fort = Math.max(fort, n); jauge(n); }, 60);
    T.fins.push(() => { clearInterval(lire); source.disconnect(); fermer(); });
    const morceaux = []; let magneto = null;
    if (window.MediaRecorder) { magneto = new MediaRecorder(flux); magneto.ondataavailable = (e) => morceaux.push(e.data); magneto.start(); }
    dire('micro', 'Parlez pendant quatre secondes…'); await T.pause(DUREE); if (T.arrete) return '';
    if (magneto) await new Promise((ok) => { magneto.onstop = ok; magneto.stop(); });
    clearInterval(lire); jauge(0); fermer();
    const son = magneto && await c.decodeAudioData(await new Blob(morceaux, { type: magneto.mimeType }).arrayBuffer()); if (T.arrete) return '';
    if (son) fort = Math.max(fort, son.getChannelData(0).reduce((m, v) => Math.max(m, Math.abs(v)), 0) / 3);   // une page lente rate des mesures en direct
    if (fort < .004) return 'Aucun son : choisissez un autre micro, ou vérifiez qu’il n’est pas coupé.';
    if (!son) return 'Le micro vous entend.';
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = son; g.gain.value = settings.volume; s.connect(g).connect(AU.out); s.start(); T.fins.push(() => { s.disconnect(); g.disconnect(); });
    dire('micro', 'Voici ce que les autres entendent.'); await T.pause(son.duration + .1); return 'Le micro vous entend.';
  });

  /* ---------- Réglages ---------- */
  /** Un réglage vient de changer dans les paramètres. */
  function change(cle) {
    const nommer = (L, id, avant) => (id ? L.find((d) => d.id === id)?.nom || avant : '');
    if (cle === 'sortieId') { settings.sortieNom = nommer(sorties, settings.sortieId, settings.sortieNom); sauver(); arreter(); brancher().then((ok) => dire('casque', ok ? '' : 'Ce casque n’est pas disponible : le son sort par l’appareil par défaut.')); }
    if (cle === 'micId') { settings.micNom = nommer(micros, settings.micId, settings.micNom); sauver(); }
    if (cle === 'micGain' || cle === 'micId' || cle === 'micBruit' || cle === 'micEcho') { arreter(); clearTimeout(attente); attente = setTimeout(rouvrir, cle === 'micGain' ? 250 : 0); }
  }
  async function autreSortie() {   // Firefox : sa propre fenêtre de choix
    try { const d = await M.selectAudioOutput(); if (!sorties.some((x) => x.id === d.deviceId)) sorties.push({ id: d.deviceId, nom: d.label }); settings.sortieId = d.deviceId; settings.sortieNom = d.label; sauver(); peindre(); change('sortieId'); } catch { /* fenêtre fermée sans choix */ }
  }
  const ACTES = { autoriser, autreSortie, essaiCasque, essaiMicro };
  document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-ap]'); if (b) ACTES[b.dataset.ap](b); });
  M?.addEventListener?.('devicechange', async () => {
    const avant = actuelle; await lister(); await brancher();
    if (avant && !actuelle) avertir('Casque débranché', 'Le son sort par l’appareil par défaut.');
  });
  lister();
  return { peindre, change, ouvrir, brancher, contraintes: () => contraintes(settings), demander: (plus) => demander(M, settings, plus), gain: () => settings.micGain };
}
