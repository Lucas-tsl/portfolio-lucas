// Question au micro, partie calcul : repérer la parole et préparer le fichier envoyé. Fonctions pures, testées dans src/lib/ville-ecoute.test.ts.
export const FREQ = 16000, MAX_S = 12, SILENCE_S = 1.3, ATTENTE_S = 6;

/** Volume d'un paquet, de 0 à 1. */
export const volume = (P) => { let s = 0; for (let i = 0; i < P.length; i++) s += P[i] * P[i]; return Math.sqrt(s / (P.length || 1)); };

/** Suit une prise de son paquet par paquet : dit quand la personne a fini de parler. Le seuil s'adapte au bruit autour.
 *  `ajouter(volume, durée)` renvoie null, 'fini' (1,3 s de silence, ou 12 s) ou 'rien' (personne n'a parlé). */
export function suivreParole() {
  let t = 0, fond = .004, suite = 0, debut = -1, derniere = -1;
  return {
    ajouter(v, d) {
      const seuil = Math.min(.05, Math.max(.007, fond * 3)); fond += (v - fond) * (v < fond ? .3 : .005);
      if (v > seuil) { suite += d; if (debut < 0 && suite >= .12) debut = t + d - suite; if (debut >= 0) derniere = t + d; } else suite = 0;
      t += d;
      if (debut < 0) return t >= ATTENTE_S ? 'rien' : null;
      return t - derniere >= SILENCE_S || t >= MAX_S ? 'fini' : null;
    },
    get parle() { return debut >= 0; },
    /** Début et fin utiles, en secondes, avec une petite marge ; null si personne n'a parlé. */
    get utile() { return debut < 0 ? null : [Math.max(0, debut - .35), Math.min(t, derniere + .4)]; },
  };
}

/** Fichier WAV mono 16 bits : lisible par le modèle quel que soit le navigateur, et sa durée se vérifie côté serveur. */
export function wav(S, freq = FREQ) {
  const b = new ArrayBuffer(44 + S.length * 2), d = new DataView(b), mot = (o, t) => { for (let i = 0; i < 4; i++) d.setUint8(o + i, t.charCodeAt(i)); };
  mot(0, 'RIFF'); d.setUint32(4, 36 + S.length * 2, true); mot(8, 'WAVE'); mot(12, 'fmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
  d.setUint32(24, freq, true); d.setUint32(28, freq * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); mot(36, 'data'); d.setUint32(40, S.length * 2, true);
  for (let i = 0; i < S.length; i++) { const v = Math.max(-1, Math.min(1, S[i])); d.setInt16(44 + i * 2, Math.round(v * 32767), true); }
  return b;
}
