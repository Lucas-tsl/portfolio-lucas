// Vidéos des marques dans la fiche produit : shorts YouTube et extraits hébergés sur les sites des marques.
// Les données sont dans catalogue/videos.json. Rien n'est demandé à YouTube avant un clic sur « Lire ».
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
export const minutes = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Référence d'un produit, comme dans conseils.json : `657`, `g:satin-silk`, `*0` pour un produit vedette. */
export const refVideo = (brand, p) => p.gid ? 'g:' + p.gid : p.ref || '*' + (brand.products || []).findIndex(q => q.name === p.name);

/** Adresse du lecteur YouTube sans cookie publicitaire. */
export const lecteur = v => `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0&hl=fr`;

export function creerVideos({ donnees, son = () => {} }) {
  let D = { comptes:{}, videos:[] }, cadre = null; const pret = Promise.resolve(donnees).then(d => { if (d) D = d; });
  /** Vidéos d'un produit : celles qui ne parlent que de lui d'abord, les courts extraits en dernier. */
  function pour(brand, p) {
    const r = refVideo(brand, p), rang = v => (v.source === 'site' ? 100 : 0) + v.produits.length;
    return D.videos.filter(v => v.marque === brand.id && v.produits.includes(r)).sort((a, b) => rang(a) - rang(b));
  }
  function arreter() { if (!cadre) return; const c = cadre; cadre = null; c.replaceChildren(); son(true); }
  function couverture(boite, v, photo) {   // affiche : la photo du produit déjà présente dans la fiche, donc aucun appel à YouTube
    const b = document.createElement('button'); b.type = 'button'; b.className = 'vidAffiche'; b.setAttribute('aria-label', `Lire la vidéo : ${v.titre}`);
    if (photo) { const i = document.createElement('img'); i.src = photo; i.alt = ''; i.onerror = () => i.remove(); b.append(i); }
    b.insertAdjacentHTML('beforeend', '<span class="vidLire" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span>');
    b.addEventListener('click', () => lire(boite, v)); boite.replaceChildren(b);
  }
  function lire(boite, v) {
    arreter(); cadre = boite; let e;
    if (v.source === 'site') { e = document.createElement('video'); Object.assign(e, { src:v.fichier, autoplay:true, loop:true, muted:true, playsInline:true, controls:true }); e.onerror = () => { boite.textContent = 'Cette vidéo ne répond pas. Essayez-en une autre.'; }; }
    else { e = document.createElement('iframe'); e.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; e.allowFullscreen = true; e.referrerPolicy = 'strict-origin-when-cross-origin'; e.src = lecteur(v); son(false); }
    e.title = v.titre; boite.replaceChildren(e); boite.scrollIntoView({ block:'nearest' });
  }
  /** Remplit l'onglet « Vidéos » de la fiche. */
  function afficher(racine, brand, p) {
    arreter(); const L = pour(brand, p), photo = (p.images || [])[0], C = D.comptes[brand.id] || {}; if (!L.length) return;
    racine.innerHTML = `<div class="vid"><div class="vidCadre"></div><p class="vidTitre" aria-live="polite"></p><p class="vidNote"></p>${L.length > 1 ? `<ul class="vidListe">${L.map((v, i) => `<li><button type="button" data-video="${i}"><span>${esc(v.titre)}</span><small>${minutes(v.duree)}</small></button></li>`).join('')}</ul>` : ''}
      <p class="vidComptes">${C.youtube ? `<a href="${esc(C.youtube)}" target="_blank" rel="noopener">Chaîne YouTube ↗</a>` : ''}${C.instagram ? `<a href="${esc(C.instagram)}" target="_blank" rel="noopener">Instagram ↗</a>` : ''}</p></div>`;
    const boite = racine.querySelector('.vidCadre'), B = [...racine.querySelectorAll('[data-video]')];
    const choisir = (i, jouer) => { const v = L[i]; arreter(); boite.classList.toggle('large', v.format === 'horizontal'); racine.querySelector('.vidTitre').textContent = v.titre;
      racine.querySelector('.vidNote').textContent = v.source === 'site' ? 'Extrait muet, lu depuis le site de la marque.' : 'Lue par YouTube, qui reçoit votre adresse IP au lancement.';
      B.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); if (jouer) lire(boite, v); else couverture(boite, v, photo); };
    B.forEach((b, i) => b.addEventListener('click', () => choisir(i, true)));
    racine.firstElementChild.addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'KeyL' || e.code === 'KeyO') e.stopPropagation(); });   // Espace lit la vidéo au lieu de tester le produit
    choisir(0, false);
  }
  return { pret, pour, afficher, arreter, get enLecture() { return !!cadre; }, get donnees() { return D; } };
}
