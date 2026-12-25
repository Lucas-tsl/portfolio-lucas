// Vidéos des marques dans la galerie de la fiche produit, en vignettes à la suite des photos : shorts YouTube et extraits
// hébergés sur les sites des marques. Les données sont dans catalogue/videos.json. Le navigateur ne demande rien à YouTube
// avant l'accord du visiteur : les vignettes passent par notre serveur (/api/ville-vignette).
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
export const minutes = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Référence d'un produit, comme dans conseils.json : `657`, `g:satin-silk`, `*0` pour un produit vedette. */
export const refVideo = (brand, p) => p.gid ? 'g:' + p.gid : p.ref || '*' + (brand.products || []).findIndex(q => q.name === p.name);

/** Adresse du lecteur YouTube sans cookie publicitaire. */
export const lecteur = v => `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0&hl=fr`;

/** Image d'une vidéo YouTube, relayée par notre serveur. */
export const vignette = v => `/api/ville-vignette/${v.id}`;

// Logos officiels, tracés du paquet simple-icons
const LOGOS = {
  youtube:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M8 7h9v10H8z"/><path fill="#f00" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
  instagram:'<svg viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="igDegrade" cx=".27" cy="1.08" r="1.2"><stop offset="0" stop-color="#fd5"/><stop offset=".12" stop-color="#fd5"/><stop offset=".5" stop-color="#ff543e"/><stop offset="1" stop-color="#c837ab"/></radialGradient></defs><path fill="url(#igDegrade)" d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg>',
};
const LIRE = '<svg class="vidLire" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';

// Le lecteur YouTube peut déposer des traceurs : la CNIL demande un accord avant de l'activer. Il est gardé sur l'appareil et se retire sous les vidéos.
const ACCORD = 'novi-youtube';
const lireAccord = () => { try { return localStorage.getItem(ACCORD) === '1'; } catch { return false; } };
const garderAccord = oui => { try { if (oui) localStorage.setItem(ACCORD, '1'); else localStorage.removeItem(ACCORD); } catch { /* stockage refusé : l'accord vaut pour cette visite */ } };
const REGLES = '<a href="https://policies.google.com/privacy?hl=fr" target="_blank" rel="noopener">Règles de Google</a>';

/**
 * `galerie` : le bloc des photos, qui prend la classe `vid` pendant la lecture. `cadre` : là où la vidéo se lit, à la place de la
 * grande photo. `vignettes` : la rangée des photos. `pied` : titre de la vidéo et comptes de la marque.
 */
export function creerVideos({ donnees, galerie, cadre, vignettes, pied, son = () => {}, lancee = () => {} }) {
  let D = { comptes:{}, videos:[] }, enCours = false, accord = lireAccord(); const pret = Promise.resolve(donnees).then(d => { if (d) D = d; });
  /** Vidéos d'un produit : celles qui ne parlent que de lui d'abord, les courts extraits en dernier. */
  function pour(brand, p) {
    const r = refVideo(brand, p), rang = v => (v.source === 'site' ? 100 : 0) + v.produits.length;
    return D.videos.filter(v => v.marque === brand.id && v.produits.includes(r)).sort((a, b) => rang(a) - rang(b));
  }
  const titre = t => { const e = pied.querySelector('.vidTitre'); if (e) e.textContent = t; };
  function arreter() {
    if (!enCours) return; enCours = false; cadre.replaceChildren(); galerie.classList.remove('vid', 'large'); titre('');
    vignettes.querySelectorAll('[data-video]').forEach(b => b.classList.remove('on')); son(true);
  }
  const noter = () => {
    const n = pied.querySelector('.vidNote'); if (!n) return;
    n.innerHTML = accord ? 'Vous avez accepté les vidéos YouTube. <button type="button" data-retirer>Retirer mon accord</button>' : 'YouTube ne reçoit rien tant que vous n’avez pas accepté ses vidéos.';
    if (accord) n.querySelector('[data-retirer]').addEventListener('click', () => { accord = false; garderAccord(false); arreter(); noter(); });
  };
  /** Carte affichée à la place de la vidéo, avant la première lecture YouTube. */
  function demander(v, bouton) {
    const c = document.createElement('div'); c.className = 'vidAccord';
    c.innerHTML = `<p>YouTube (Google) lit cette vidéo. Il recevra votre adresse IP et pourra déposer des traceurs pour ses statistiques et ses services.</p><button type="button">Accepter et lire</button><small>Sinon, choisissez une photo : la fiche reste complète. ${REGLES}</small>`;
    c.querySelector('button').addEventListener('click', () => { accord = true; garderAccord(true); noter(); lire(v, bouton); }); return c;
  }
  function lire(v, bouton) {
    arreter(); enCours = true; let e; const attend = v.source !== 'site' && !accord;
    if (attend) e = demander(v, bouton);
    else if (v.source === 'site') { e = document.createElement('video'); Object.assign(e, { src:v.fichier, autoplay:true, loop:true, muted:true, playsInline:true, controls:true }); e.onerror = () => { cadre.textContent = 'Cette vidéo ne répond pas. Essayez-en une autre.'; }; }
    else { e = document.createElement('iframe'); e.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; e.allowFullscreen = true; e.referrerPolicy = 'strict-origin-when-cross-origin'; e.src = lecteur(v); son(false); }
    if (!attend) e.title = v.titre; cadre.replaceChildren(e); galerie.classList.add('vid'); galerie.classList.toggle('large', v.format === 'horizontal'); titre(v.titre);
    vignettes.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === bouton)); vignettes.scrollLeft = bouton.offsetLeft - vignettes.offsetLeft - bouton.offsetWidth; cadre.scrollIntoView({ block:'nearest' }); if (attend) e.querySelector('button').focus({ preventScroll:true }); else lancee(v);
  }
  function bouton(v) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.video = v.id; b.title = v.titre; b.setAttribute('aria-label', `Lire la vidéo : ${v.titre} (${minutes(v.duree)})`);
    const site = v.source === 'site', i = document.createElement(site ? 'video' : 'img');
    if (site) Object.assign(i, { muted:true, playsInline:true, preload:'metadata', src:v.fichier + '#t=0.5' }); else { i.alt = ''; i.src = vignette(v); }
    i.onerror = () => i.remove(); b.append(i); b.insertAdjacentHTML('beforeend', `${LIRE}<small>${minutes(v.duree)}</small>`);
    b.addEventListener('click', () => lire(v, b)); return b;
  }
  /** Ajoute les vidéos du produit à la suite de ses photos. Renvoie leur nombre. */
  function afficher(brand, p) {
    arreter(); const L = pour(brand, p), C = D.comptes[brand.id] || {}; pied.classList.toggle('hidden', !L.length); if (!L.length) return 0;
    vignettes.append(...L.map(bouton));
    const compte = (k, nom) => C[k] ? `<a href="${esc(C[k])}" target="_blank" rel="noopener">${LOGOS[k]}${nom}</a>` : '';
    pied.innerHTML = `<p class="vidTitre" aria-live="polite"></p>${L.some(v => v.source !== 'site') ? '<p class="vidNote"></p>' : ''}<p class="vidComptes">${compte('youtube', 'YouTube')}${compte('instagram', 'Instagram')}</p>`; noter();
    return L.length;
  }
  galerie.addEventListener('keydown', e => { if (['Space', 'KeyL', 'KeyO'].includes(e.code)) e.stopPropagation(); });   // Espace active la vignette au lieu de tester le produit
  return { pret, pour, afficher, arreter, get enLecture() { return enCours; }, get donnees() { return D; } };
}
