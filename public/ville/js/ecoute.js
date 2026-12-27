// Question au micro pour les vendeurs : on touche, on parle, l'écoute s'arrête toute seule au silence.
// Le micro n'est ouvert que pendant la question. Le son part vers /api/ville-ecoute (src/lib/ville-ecoute.ts), qui renvoie le texte et ne garde rien.
import { FREQ, MAX_S, suivreParole, volume, wav } from './ecoute-son.js';

export const MESSAGES = {
  demande: 'Autorisez le micro…', ecoute: 'Je vous écoute…', lecture: 'Je relis votre question…',
  refus: 'Micro refusé : écrivez votre question', absent: 'Aucun micro trouvé : écrivez votre question', rien: 'Je n’ai rien entendu, réessayez',
  debit: 'Trop de questions au micro : patientez ou écrivez', quota: 'Le micro fait une pause : écrivez votre question', indisponible: 'Le micro ne répond pas : écrivez votre question',
};

/** `changer(etat, message)` : 'repos', 'demande', 'ecoute' ou 'lecture'. `niveau(0..1)` : volume en direct. `prive(oui)` : coupe la voix de proximité pendant la question.
 *  `micro` : micro et volume choisis dans les paramètres (appareils.js). */
export function creerEcoute({ changer, niveau, micro, prive = () => {} }) {
  const possible = !!(navigator.mediaDevices?.getUserMedia && window.AudioWorkletNode && window.OfflineAudioContext);
  let n = 0, etat = 'repos', prise = null, envoi = null;
  const passer = (e, m = '') => { etat = e; changer(e, m); };

  function liberer() { const p = prise; prise = null; if (!p) return; p.lacher?.(); if (p.noeud) p.noeud.port.onmessage = null; p.flux?.getTracks().forEach((t) => t.stop()); p.ctx.close().catch(() => {}); niveau(0); prive(false); }
  function annuler() { n++; liberer(); envoi?.abort(); envoi = null; if (etat !== 'repos') passer('repos'); }

  async function convertir(paquets, freq, [de, a]) {
    const S = new Float32Array(paquets.reduce((s, p) => s + p.length, 0)); let o = 0; for (const p of paquets) { S.set(p, o); o += p.length; }
    const utile = S.subarray(Math.floor(de * freq), Math.ceil(a * freq)); if (freq === FREQ) return wav(utile);
    const ctx = new OfflineAudioContext(1, Math.ceil(utile.length * FREQ / freq), FREQ), b = ctx.createBuffer(1, utile.length, freq), s = ctx.createBufferSource();
    b.copyToChannel(utile, 0); s.buffer = b; s.connect(ctx.destination); s.start(); return wav((await ctx.startRendering()).getChannelData(0).subarray(0, MAX_S * FREQ));
  }
  /** Écoute une question et renvoie son texte, ou null (annulée, rien entendu, panne : le message est déjà affiché). */
  async function ecouter(boutique) {
    annuler(); const moi = ++n, C = window.AudioContext, ctx = new C(); prise = { ctx }; prive(true);   // créé pendant le toucher : exigé par iOS
    const rate = (m) => { if (moi === n) { liberer(); passer('repos', m); } return null; };
    passer('demande', MESSAGES.demande); let flux;
    const demande = micro.demander({ channelCount: 1 });
    try { [flux] = await Promise.all([demande, ctx.resume(), ctx.audioWorklet.addModule('js/ecoute-worklet.js')]); }
    catch (e) { demande.then((f) => f.getTracks().forEach((t) => t.stop()), () => {}); return rate(e?.name === 'NotAllowedError' ? MESSAGES.refus : e?.name === 'NotFoundError' ? MESSAGES.absent : MESSAGES.indisponible); }
    if (moi !== n) { flux.getTracks().forEach((t) => t.stop()); return null; }
    const noeud = new AudioWorkletNode(ctx, 'capteur-micro', { numberOfOutputs: 0 }), paquets = [], suivi = suivreParole();
    Object.assign(prise, { flux, noeud }); passer('ecoute', MESSAGES.ecoute);
    const fin = await new Promise((oui) => {
      prise.finir = () => oui(suivi.parle ? 'fini' : 'rien'); flux.getAudioTracks()[0].onended = prise.finir;
      noeud.port.onmessage = ({ data }) => { paquets.push(data); const v = volume(data), f = suivi.ajouter(v, data.length / ctx.sampleRate); niveau(Math.min(1, v * 9)); if (f) oui(f); };
      const gain = ctx.createGain(); gain.gain.value = micro.gain(); ctx.createMediaStreamSource(flux).connect(gain).connect(noeud); prise.lacher = () => oui(null);
    });
    if (moi !== n) return null; const freq = ctx.sampleRate; liberer(); if (fin !== 'fini') return rate(MESSAGES.rien);
    passer('lecture', MESSAGES.lecture); envoi = new AbortController(); const e = envoi, stop = setTimeout(() => e.abort(), 12000);
    try {
      const r = await fetch(`/api/ville-ecoute?boutique=${boutique}`, { method: 'POST', headers: { 'Content-Type': 'audio/wav' }, signal: e.signal, body: await convertir(paquets, freq, suivi.utile) });
      const q = r.ok ? await r.json() : { raison: 'indisponible' }; if (moi !== n) return null;
      if (q.mode !== 'texte') return rate(q.mode === 'rien' ? MESSAGES.rien : MESSAGES[q.raison] || MESSAGES.indisponible);
      passer('repos'); return q.texte;
    } catch { return rate(MESSAGES.indisponible); } finally { clearTimeout(stop); if (envoi === e) envoi = null; }
  }
  return { possible, ecouter, annuler, /** Fin de la question sans attendre le silence. */ finir: () => prise?.finir?.(), get etat() { return etat; } };
}
