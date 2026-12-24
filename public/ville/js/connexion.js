// Connexion au salon multijoueur : le salon Cloudflare du site d'abord, l'ancien serveur Render en secours, sinon la ville se visite seul.
// Un salon privé (/ville?salon=code) ne bascule jamais sur le secours : on n'y serait plus entre amis.
const LETTRES = 'abcdefghijkmnpqrstuvwxyz23456789', ESSAIS = 2, ESSAIS_SECOURS = 8, PATIENCE = 7000;
const VIE = 25000, SILENCE = 65000, REPOS = 10 * 60000;   // signe de vie, connexion jugée perdue, onglet oublié

export function nouveauCode() { return Array.from(crypto.getRandomValues(new Uint8Array(10)), (n) => LETTRES[n % LETTRES.length]).join(''); }
export function codeDemande(recherche = location.search) { const c = new URLSearchParams(recherche).get('salon'); return c && /^[a-z0-9]{10}$/.test(c) ? c : null; }

/** `secours()` : adresse de l'ancien serveur. `bonjour()` : premier message. `perdu(encore)` : connexion fermée après avoir été ouverte. */
export function creerConnexion({ net, secours, bonjour, recevoir, etat, perdu, exclu }) {
  let code = codeDemande(), essais = 0, enSecours = false, minuterie = 0, recu = 0, voulu = false, endormi = 0;
  const adresse = () => enSecours ? secours() : `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ville/salon${code ? `?code=${code}` : ''}`;
  const plusTard = (ms) => { clearTimeout(minuterie); minuterie = setTimeout(tenter, ms * (.75 + Math.random() * .5)); };   // un peu de hasard : après une mise en ligne, tout le monde ne revient pas à la même seconde

  function tenter() {
    clearTimeout(minuterie);
    if (net.ws || !voulu || location.protocol === 'file:' || !('WebSocket' in window)) return;
    if (!net.opened) etat(enSecours && essais ? 'retry' : 'connect', enSecours);
    let ws, ouvert = false, fini = false; try { ws = new WebSocket(adresse()); } catch { rate(); return; }
    net.ws = ws; net.direct = !enSecours;
    const garde = setTimeout(() => { if (!ouvert && !enSecours) { ws.close(); fermer(); } }, PATIENCE);
    ws.onopen = () => { ouvert = true; recu = Date.now(); clearTimeout(garde); ws.send(JSON.stringify(bonjour())); };
    ws.onmessage = (e) => { recu = Date.now(); if (e.data === 'pong') return; let m; try { m = JSON.parse(e.data); } catch { return; } if (m.t === 'welcome') { net.opened = true; essais = 0; } recevoir(m); };
    ws.onclose = (e) => fermer(e.code);
    function fermer(motif) {
      if (fini) return; fini = true; clearTimeout(garde); if (net.ws !== ws) return;   // déjà remplacée
      const etait = net.opened && ouvert; net.ws = null; if (motif === 4003) voulu = false;
      if (etait) perdu(voulu); if (motif === 4003) { exclu(); return; } if (voulu) rate(etait);
    }
  }
  function rate(etait) {
    essais++;
    if (!enSecours && essais >= ESSAIS && !etait) { if (!code) { enSecours = true; essais = 0; plusTard(300); return; } if (essais >= ESSAIS_SECOURS) { etat('down'); return; } }
    if (enSecours && essais > ESSAIS_SECOURS) { net.opened = false; etat('down'); return; }
    plusTard(etait ? 1500 : Math.min(3000 * essais, 20000));
  }
  function couper() { const ws = net.ws; if (!ws) return; net.ws = null; ws.close(1000); if (net.id) perdu(false); }

  setInterval(() => {
    const ws = net.ws; if (!ws || ws.readyState !== 1 || !net.direct) return;
    if (Date.now() - recu > SILENCE) { ws.close(); net.ws = null; perdu(true); rate(true); return; }
    ws.send('ping');
  }, VIE);
  document.addEventListener('visibilitychange', () => {
    clearTimeout(endormi);
    if (document.hidden) endormi = setTimeout(couper, REPOS);   // onglet oublié : on rend la place
    else if (voulu && !net.ws) { essais = 0; tenter(); }
  });

  return {
    entrer() { voulu = true; tenter(); },
    reessayer() { voulu = true; essais = 0; enSecours = false; if (!net.ws) tenter(); },
    /** Passe dans un salon privé, ou revient sur la place avec `null`. */
    changer(c) { couper(); code = c; enSecours = false; essais = 0; net.opened = false; const u = new URL(location.href); c ? u.searchParams.set('salon', c) : u.searchParams.delete('salon'); history.replaceState(null, '', u); voulu = true; tenter(); },
    get code() { return code; },
    get lien() { const u = new URL('/ville', location.origin); if (code) u.searchParams.set('salon', code); return u.href; },
  };
}
