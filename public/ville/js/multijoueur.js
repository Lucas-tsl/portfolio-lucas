// Multijoueur : assemble la connexion, les visiteurs, les gestes, le personnage et les feux d'artifice.
// index.html garde le chat et la voix ; il appelle ce module aux endroits marqués MULTI.
import { creerConnexion, nouveauCode } from './connexion.js';
import { creerVisiteurs, avancer } from './visiteurs.js';
import { creerApparence } from './apparence.js';
import { creerFeux } from './feux.js';
import { creerRoue, creerEmoji, jouer, GESTES } from './gestes.js';
import { humeur } from './vie.js';

const slug = (s) => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
/** Référence stable d'un produit : catalogue du site, gamme Jozz (avec sa teinte) ou produit vedette. */
export const refProduit = (p, brand) => `${brand.id}/${p.ref ? 'r' + slug(p.ref) : p.gid ? `g${slug(p.gid)}${p.t == null ? '' : '.' + p.t}` : 'n' + slug(p.name)}`;

export function creerMultijoueur(X) {
  const { net, scene, renderer, camera, player, me, $, envoyer, dire, toast, notes, tactile, hash } = X;
  let index = null; const produits = {
    trouver(ref) { if (!index) index = new Map(X.interactables.filter((o) => o.userData.product).map((o) => [refProduit(o.userData.product, o.userData.brand), o.userData])); return index.get(ref) || null; },
    fabriquer:X.fabriquer, taille:X.taille,
  };
  let pseudo0 = ''; const hasard = String(Math.random()), pseudo = () => pseudo0 || $('pseudo').value.trim().slice(0, 16) || hasard;   // sans pseudo : un personnage au hasard
  const apparence = creerApparence({ renderer, person:X.person, SKINS:X.SKINS, HAIRS:X.HAIRS, COATS:X.COATS, oublier, change:(a) => { X.refaire(); dansSalon({ t:'look', a }); } });
  const mienne = () => apparence.choisi || apparence.depuis(hash(pseudo()) % 97);
  const visiteurs = creerVisiteurs({ net, scene, person:X.person, apparence, sitPose:X.sitPose, nameTex:X.nameTex, blob:X.blob, ondes:X.ondes, interactables:X.interactables, oublier, masque:X.masque, joueur:() => player.pos, produit:produits, hash });
  const feux = creerFeux({ scene, renderer, camera, son:(d) => notes.explosion(d) });
  const dansSalon = (m) => { if (net.direct && net.id) envoyer(m); };   // l'ancien serveur ne connaît pas ces messages

  /** Rend la mémoire d'un personnage : seules ses formes fusionnées lui sont propres, le reste est partagé. */
  function oublier(p) { p.root.traverse((o) => { if (o.isSkinnedMesh) { if (!X.partagee(o.geometry)) o.geometry.dispose(); o.skeleton?.dispose(); } if (o.userData.xmas) { const i = X.xmasObjs.indexOf(o); if (i >= 0) X.xmasObjs.splice(i, 1); } }); const j = X.PEOPLE.indexOf(p); if (j >= 0) X.PEOPLE.splice(j, 1); }

  /* ---------- Connexion ---------- */
  const connexion = creerConnexion({ net, secours:X.secours, recevoir:X.recevoir, etat:X.etat,
    bonjour:() => ({ t:'hello', name:pseudo0, a:mienne(), ...X.position() }),
    perdu(encore) { [...net.players.keys()].forEach(X.retirer); net.id = null; net.ecart = undefined; X.liste(); outils(); if (encore) dire('Connexion perdue, nouvelle tentative…'); },
    exclu() { X.etat('exclu'); } });
  function entrer(nom) { pseudo0 = nom; connexion.entrer(); }

  /* ---------- Messages propres au salon ---------- */
  function message(m) {
    switch (m.t) {
      case 'lot': for (const [id, x, z, gy, yaw, seat] of m.p) if (id !== net.id) visiteurs.situer(id, x, z, gy, yaw, seat, m.s); break;
      case 'pos': visiteurs.situer(m.id, m.x, m.z, m.gy, m.yaw, m.seat); break;
      case 'geste': { const p = visiteurs.geste(m.id, m.g); if (!p || X.masque(p.name)) break; const d = Math.hypot(p.x - player.pos.x, p.z - player.pos.z); if (d < 22) { dire(`${GESTES[m.g].emoji} ${p.name}`); notes.geste(m.g, 1 - d / 30); } break; }
      case 'montre': visiteurs.montrer(m.id, m.r); break;
      case 'look': visiteurs.relooker(m.id, m.a); break;
      case 'absent': { const p = net.players.get(m.id); if (p) { p.abs = m.on; X.liste(); } break; }
      case 'feu': feux.lancer(m.g); toast('Feu d’artifice', `${m.avec.join(', ').replace(/, ([^,]*)$/, ' et $1')} ont applaudi ensemble à la fontaine. Levez les yeux !`, 5200); break;
      case 'ice': X.relais(m.ice); break;
    }
  }
  document.addEventListener('visibilitychange', () => dansSalon({ t:'absent', on:document.hidden }));

  /* ---------- Mes gestes ---------- */
  let nom = null, t = 0, emoji = null;
  const bulle = document.createElement('div'); bulle.id = 'monGeste'; bulle.setAttribute('aria-hidden', 'true'); document.body.append(bulle);
  function faire(g) {
    nom = g; t = 0; if (me.av) { emoji ||= creerEmoji(me.av.root); emoji.lancer(g); if (GESTES[g].humeur) humeur(me.av, GESTES[g].humeur, GESTES[g].d); }
    X.main.geste(g);
    if (X.vue() !== 'tp') { bulle.textContent = GESTES[g].emoji; bulle.classList.remove('va'); void bulle.offsetWidth; bulle.classList.add('va'); }
    notes.geste(g, .8); dansSalon({ t:'geste', g });
  }
  const roue = creerRoue({ peutOuvrir:X.libre, choisir:faire, tactile });
  function moi(dt, assis, visible) {
    if (visible) me.av.head.rotation.set(-player.pitch * .55, me.av.appui || 0, 0);   // la tête suit le regard ; les gestes s'y ajoutent, il faut donc repartir de zéro à chaque image
    if (emoji) emoji.maj(dt); if (nom) { t += dt; if (t > GESTES[nom].d) nom = null; else if (visible) jouer(me.av, nom, t, assis); } else me.av.body.position.z = 0; }

  /* ---------- Rencontre d'un visiteur ---------- */
  const invite = (u) => { const q = visiteurs.produitDe(u.id); return q ? `${u.name} regarde « ${q.product.name} » : le voir aussi` : `Saluer ${u.name}`; };
  function interagir(u) { const q = visiteurs.produitDe(u.id); if (q) X.ouvrirProduit({ userData:q }); else faire('salut'); }
  function regarde(p, brand) { dansSalon({ t:'montre', r:p ? refProduit(p, brand) : null }); }

  /* ---------- Outils sous la liste des visiteurs ---------- */
  const barre = document.createElement('div'); barre.id = 'salonOutils'; $('online').append(barre);
  function outils() {
    const prive = !!connexion.code;
    barre.innerHTML = `${prive ? '<p>Salon privé : il faut le lien pour entrer.</p>' : ''}<button type="button" data-o="inviter">${prive ? 'Copier le lien' : 'Inviter des amis'}</button>${prive ? '<button type="button" data-o="place">Place publique</button>' : ''}<button type="button" data-o="perso">Mon personnage</button><button type="button" data-o="geste">Gestes${tactile ? '' : ' <kbd>G</kbd>'}</button>`;
    barre.classList.toggle('secours', net.direct === false);
  }
  async function inviter() {
    if (!connexion.code) connexion.changer(nouveauCode()); outils(); const url = connexion.lien;
    if (tactile && navigator.share) { try { await navigator.share({ title:'La ville du Groupe Novi', text:'Rejoins-moi dans la ville :', url }); return; } catch { /* partage annulé : on copie */ } }
    try { await navigator.clipboard.writeText(url); toast('Lien copié', 'Envoyez-le à vos amis : vous serez entre vous, à l’écart des autres visiteurs.', 5000); } catch { prompt('Lien de votre salon privé :', url); }
  }
  barre.addEventListener('click', (e) => { const o = e.target.closest('button')?.dataset.o; if (o === 'inviter') inviter(); else if (o === 'place') { connexion.changer(null); outils(); } else if (o === 'perso') apparence.ouvrir(mienne()); else if (o === 'geste') roue.ouvrir(); });
  outils();
  { const b = document.createElement('button'); b.type = 'button'; b.className = 'setOpen'; b.id = 'persoOpen'; b.innerHTML = '🧥 Mon personnage <small>tenue, couleurs, coiffure…</small>'; b.addEventListener('click', () => apparence.ouvrir(mienne())); $('setOpen').before(b); }
  if (connexion.code) { const p = document.createElement('p'); p.className = 'note'; p.id = 'salonInvite'; p.textContent = 'Vous êtes invité dans un salon privé : vous y retrouverez vos amis.'; $('go').before(p); }

  return {
    entrer, message, moi, invite, interagir, regarde, faire, outils, visiteurs, feux, connexion, roue, avancer,
    reessayer:() => connexion.reessayer(),
    personnage:() => { emoji = null; const o = apparence.options(mienne()); X.main.habiller(o); return X.person(o); },
    ajouter:visiteurs.ajouter, retirer:visiteurs.retirer,
    maj(dt) { visiteurs.maj(dt); feux.maj(dt); if (net.players.size && !feux.pret && (this.attend = (this.attend || 0) + dt) > 4) { feux.pret = true; feux.preparer(); } },
    points(dessine) { net.players.forEach((p) => { if (!X.masque(p.name)) dessine(p.x, p.z, `hsl(${hash(p.name) % 360},75%,45%)`); }); },
    rejoindre(id) { const p = net.players.get(id); if (!p || !connexion.code) return; const a = p.yaw; for (const d of [1.4, 1.8, 2.4]) for (const k of [Math.PI, Math.PI / 2, -Math.PI / 2, 0]) { const x = p.x + Math.sin(a + k) * d, z = p.z + Math.cos(a + k) * d; if (X.bloque(x, z)) continue; player.seat = null; player.pos.x = x; player.pos.z = z; player.yaw = Math.atan2(x - p.x, z - p.z); return; } },
    signaler(id) { const p = net.players.get(id); if (!p) return; dansSalon({ t:'signaler', id }); if (!X.masque(p.name)) X.masquer(p.name); dire(`${p.name} est signalé et masqué. Plusieurs signalements l’excluent du salon.`); },
  };
}
