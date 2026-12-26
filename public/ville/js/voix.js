// Voix des personnages : phrases enregistrées (voix/*.mp3, index catalogue/voix.json), placées dans l'espace.
// Jamais la synthèse vocale du navigateur : selon l'appareil, elle sonne comme un robot. Sans enregistrement, le texte s'affiche seul.
const DOSSIER = 'voix/', GARDES = 40;

/** `sortie()` : { ctx, master } de l'ambiance sonore, ou null. `index` : { voix: { phrase: [fichier, secondes] } }. */
export function creerVoix({ index, sortie, reglages, joueur }) {
  const sons = new Map(); let encours = null, file = [], tour = 0;
  const trouver = (voix, texte) => (index[voix] || {})[texte] || null;

  function charger(ctx, fichier) {
    let s = sons.get(fichier);
    if (s) sons.delete(fichier);   // remis en fin de liste : le plus ancien part le premier
    else s = fetch(`${DOSSIER}${fichier}.mp3`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).catch(() => { sons.delete(fichier); return null; });
    sons.set(fichier, s); if (sons.size > GARDES) sons.delete(sons.keys().next().value);
    return s;
  }
  /** Volume et côté, selon la place du personnage et le regard du joueur. */
  function placer(e, tout) {
    const m = e.p.root.matrixWorld.elements, dx = m[12] - joueur.pos.x, dz = m[14] - joueur.pos.z, d = Math.hypot(dx, dz), t = e.ctx.currentTime;
    const cote = d > .3 ? (dx * Math.cos(joueur.yaw) - dz * Math.sin(joueur.yaw)) / d : 0, force = Math.min(1.5, 1 / Math.max(.01, reglages.volume)) / (1 + Math.max(0, d - 2) * .3);
    if (tout) e.gain.gain.value = force; else e.gain.gain.setTargetAtTime(force, t, .08);
    if (e.pan) { if (tout) e.pan.pan.value = cote * .55; else e.pan.pan.setTargetAtTime(cote * .55, t, .08); }
  }
  function finir(e, coupe) {
    if (encours !== e) return; encours = null; clearInterval(e.suivi);
    if (e.source) { e.source.onended = null; if (coupe) { e.gain.gain.cancelScheduledValues(e.ctx.currentTime); e.gain.gain.setTargetAtTime(0, e.ctx.currentTime, .03); e.source.stop(e.ctx.currentTime + .15); } }
    if (coupe) e.p.talk = 0; else if (file.length) lancer(file.shift());
  }
  async function lancer(e) {
    encours = e; const n = tour, son = await charger(e.ctx, e.fichier);
    if (n !== tour || encours !== e) return; if (!son || !reglages.sound) { finir(e); return; }
    e.source = e.ctx.createBufferSource(); e.source.buffer = son; e.gain = e.ctx.createGain(); e.pan = e.ctx.createStereoPanner ? e.ctx.createStereoPanner() : null;
    e.source.connect(e.gain); (e.pan ? e.gain.connect(e.pan) : e.gain).connect(e.master); placer(e, true);
    e.source.onended = () => finir(e); e.source.start(); e.p.talk = son.duration; e.suivi = setInterval(() => placer(e), 120);
  }

  return {
    /** Aucun enregistrement dans cette langue : le réglage du son des vendeurs ne sert à rien. */
    vide: !Object.keys(index).length,
    existe: (voix, texte) => !!trouver(voix, texte),
    get parle() { return !!encours; },
    /** Charge une phrase à l'avance, pour qu'elle parte sans délai. */
    preparer(p, texte) { const s = sortie(), t = trouver(p.voix, texte); if (s && t && reglages.sound) charger(s.ctx, t[0]); },
    /** Dit une phrase, après celle en cours. `fond` : conversation d'à côté, qui se tait si quelqu'un parle déjà.
     *  Renvoie sa durée en secondes, 0 si rien n'est dit. */
    dire(p, texte, { fond = false } = {}) {
      const s = sortie(), t = trouver(p.voix, texte); if (!s || !t || !reglages.sound || (fond && encours)) return 0;
      if (s.ctx.state === 'suspended') s.ctx.resume();
      const e = { p, fichier: t[0], ctx: s.ctx, master: s.master, fond };
      if (encours && encours.fond) finir(encours, true);
      if (encours) file = [e]; else lancer(e);
      return t[1];
    },
    arreter() { tour++; file = []; if (encours) finir(encours, true); },
  };
}
