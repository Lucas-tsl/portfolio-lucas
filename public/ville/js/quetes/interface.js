// Panneaux, carte d'objectif et bouton des quêtes. Un seul panneau à la fois ; la ville se fige derrière (voir « geler » dans index.html).
export const ICONES = {
  carnet:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 4v16M12.5 9h3.5"/>', chasse:'<circle cx="8" cy="12" r="4.5"/><path d="M12.5 12H21M18 12v4M15 12v3"/>',
  parfum:'<path d="M8 10h8l1.5 3v7h-11v-7z"/><path d="M10 10V7h4v3M10 4.5h4M18 5h2M18 8l2 1M6.5 15h11"/>', teintes:'<path d="M9 21h6v-8H9zM10 13V7l4-3v9M9 17h6"/>', commande:'<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V9.5M10 3h4M18 7l1.5-1.5"/>',
  herbier:'<path d="M12 21V9M12 13C7 13 5 10 5 6c4 0 7 2 7 7zM12 11c0-4 3-7 7-7 0 5-2 7-7 7z"/>', course:'<path d="M6 21V4M6 5c4-2 7 2 12 0v8c-5 2-8-2-12 0"/>', etoiles:'<path d="M12 4l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>',
};
export const icone = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONES[n]}</svg>`;
export const etoiles = n => `<span class="qet" role="img" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${[1, 2, 3].map(i => i <= n ? '<b>★</b>' : '★').join('')}</span>`;

export function creerInterface({ geler, tactile }) {
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./quetes.css', import.meta.url).href; document.head.append(css);
  const dom = (tag, id, html = '') => { const e = document.createElement(tag); e.id = id; e.className = 'hidden'; e.innerHTML = html; document.body.append(e); return e; };
  const bouton = dom('button', 'qBtn', `${icone('carnet')}<span>Quêtes</span><kbd>J</kbd>`); bouton.type = 'button'; bouton.setAttribute('aria-label', 'Ouvrir le carnet de quêtes');
  const hud = dom('div', 'qHud'), compte = dom('div', 'qCompte'); hud.setAttribute('role', 'status'); hud.setAttribute('aria-live', 'off');
  let ouvert = null;

  /** options : { titre, sous, corps, pied, cote, fermer() } en HTML déjà sûr. Rend { el, corps, $ }. Rappelé pendant qu'un panneau est ouvert, il le remplace. */
  function panneau({ titre, sous = '', corps, pied = '', cote = false, fermer }) {
    const deja = ouvert; if (deja) deja.el.remove(); else geler(true);
    const el = document.createElement('div'); el.id = 'q'; el.className = cote ? 'cote' : 'centre';
    el.innerHTML = `<div class="qp" role="dialog" aria-modal="true" aria-labelledby="qTitre" tabindex="-1"><header><h2 id="qTitre">${titre}${sous ? `<p>${sous}</p>` : ''}</h2><button class="fermer" type="button" aria-label="Fermer">×</button></header><div class="corps">${corps}</div>${pied ? `<footer>${pied}</footer>` : ''}</div>`;
    document.body.append(el); ouvert = { el, fermer }; document.body.classList.add('qpanneau');
    el.querySelector('.fermer').addEventListener('click', () => clore()); if (!cote) el.addEventListener('pointerdown', e => { if (e.target === el) clore(); });
    el.querySelector('.qp').focus({ preventScroll:true });
    return { el, corps:el.querySelector('.corps'), $:s => el.querySelector(s), $$:s => [...el.querySelectorAll(s)] };
  }
  /** clavier : fermé par Échap, le navigateur refuse alors de reprendre la souris tout de suite. */
  function clore(clavier = false) { if (!ouvert) return; const o = ouvert; ouvert = null; o.el.remove(); document.body.classList.remove('qpanneau'); geler(false, clavier); if (o.fermer) o.fermer(); }
  addEventListener('keydown', e => {
    if (!ouvert) return;
    if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); clore(true); return; }
    if (e.key === 'Tab') {   // le focus reste dans le panneau
      const L = [...ouvert.el.querySelectorAll('button:not(:disabled), input, a[href]')].filter(b => b.offsetParent), a = document.activeElement; if (!L.length) return;
      if (e.shiftKey && (a === L[0] || !L.includes(a))) { e.preventDefault(); L[L.length - 1].focus(); } else if (!e.shiftKey && (a === L[L.length - 1] || !ouvert.el.contains(a))) { e.preventDefault(); L[0].focus(); }
    }
    e.stopImmediatePropagation();   // ni déplacement ni raccourci du jeu pendant un panneau
  }, true);

  let dernier = '';
  function objectif(html, centre = false) {   // carte d'objectif ; chaîne vide : rien à afficher
    const cle = html + centre; if (cle === dernier) return; dernier = cle; hud.innerHTML = html; hud.classList.toggle('hidden', !html); hud.classList.toggle('centre', centre && !tactile); hud.classList.toggle('enigme', !centre);
    document.body.classList.toggle('qcentre', !!html && centre && !tactile); document.body.classList.toggle('qhud', !!html);
  }
  function secouer() { hud.classList.remove('faux'); void hud.offsetWidth; hud.classList.add('faux'); }
  function compter(texte) { compte.innerHTML = texte ? `<span>${texte}</span>` : ''; compte.classList.toggle('hidden', !texte); }
  return { bouton, hud, panneau, clore, objectif, secouer, compter, get ouvert() { return !!ouvert; } };
}
