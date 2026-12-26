// Ce que sait un vendeur, et ce qu'il a le droit de dire. Fonctions pures, sans Three.js ni réseau.
// Le jeu s'en sert pour répondre sans IA ; le serveur (src/lib/ville-vendeur.ts) s'en sert pour encadrer et contrôler l'IA.
// Tests : src/lib/ville-vendeur.test.ts. Règle : chaque fait vient du catalogue, aucun conseil de santé.

/* ---------- Mots ---------- */
export const plat = (t) => String(t).toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9%€]+/g, ' ').replace(/ ?€ ?/g, ' € ').trim();
/** Racine grossière : « boisées » et « bois », « rouges » et « rouge » se rejoignent. */
export const racine = (m) => { let r = m; if (r.length > 4) r = r.replace(/[sx]$/, ''); while (r.length > 4 && r.endsWith('e')) r = r.slice(0, -1); return r; };
const VIDES = new Set(('a ai aime aimerais alors as au aussi autre aux avec avez avoir bien bon bonjour bonsoir ca ce cela ces cet cette chercher cherche chez choix choisir comme comment conseil conseiller conseillez dans de des dire dites du elle elles en entre est et etre eu fait faire faites faut il ils je jeune jour la le les leur lui ma mais me mes moi mon ne nos notre nous on ou par pas peu peut peux plus pour pouvez pourriez prendre prefere preferez produit produits propose proposer proposez puis quand que quel quelle quelles quels quelque qui quoi sa salut sans se ses si son sont sur svp ta te tes toi ton tous tout toute tres trop trouver tu un une veut veux voir voila voir voudrais vos votre voulez vous vraiment y idee truc chose offrir recherche besoin envie plait merci oui non suis serait soit genre type tones tons ton euro euros prix cher chere coute combien moins max maximum budget montrez montrer montre emmenez emmene mene ouest parfait super avez').split(' ').map(racine));
export const mots = (t) => plat(t).split(' ').map(racine).filter((m) => m.length > 1 && !VIDES.has(m));

// Ce que le visiteur dit -> ce qui est écrit dans les fiches
const IDEES = {
  senteurs: {
    'fleuri floral fleur': 'floral fleuri fleur jasmin rose muguet ylang tiare hibiscus lotus magnolia neroli geranium',
    'fruite fruit': 'fruite fruit poire mangue litchi prune cassis framboise peche pasteque figue pomme',
    'frais fraicheur leger agrume ete vivifiant tonique petillant': 'frais fraicheur agrume citron orange pamplemousse bergamote mandarine hesperide petillant vivacite',
    'gourmand sucre dessert patisserie': 'gourmand gourmandise vanille caramel chocolat cafe cacao amande pistache madeleine tonka',
    'boise bois masculin homme foret': 'boise bois cedre santal vetiver oud patchouli',
    'epice oriental chaud soir soiree hiver intense': 'epice oriental encens oud ambre poivre muscade cumin intense chaleur',
    'soleil solaire plage vacances exotique monoi': 'solaire soleil monoi tiare sable mangue hibiscus',
    'propre doux douceur discret poudre': 'musc douceur doux delicat the lavande',
    'cadeau offrir noel': 'coffret decouverte',
    'essayer tester echantillon decouvrir': 'decouverte echantillon fiole',
    'savon douche': 'gel douche savon', 'corps cheveux': 'brume gel douche',
  },
  physiomins: {
    'sale aperitif apero': 'aperitif chips tortilla barbecue sel veloute',
    'sucre dessert gouter gourmand': 'chocolat vanille gaufrette biscuit madeleine brownie barre',
    'encas collation snack grignoter': 'barre snack biscuit gaufrette chips',
    'matin petit dejeuner': 'petit dejeuner muesli pain crepe tartiner',
    'repas diner plat midi soupe chaud': 'plat veloute soupe spaghetti milk shake',
    'boire boisson': 'boisson infusion milk shake cappuccino chocolat chaud the tisane',
    'fruit fruite': 'fraise citron cranberry grenade peche mangue fruits rouges',
    'accessoire': 'accessoire gourde shaker roller brosse',
  },
  jozz: {
    'cadeau offrir noel fete': 'coffret noel cracker calendrier',
    'levre bouche': 'levre rouge gloss baume huile crayon', 'mat': 'mat veloute', 'brillant brillance glossy': 'gloss brillance huile miroir',
    'oeil yeux regard paupiere': 'yeux palette mascara eyeliner fard liner', 'cil': 'mascara cil', 'sourcil': 'sourcil',
    'teint peau joue bonne mine': 'teint blush bronzer highlighter poudre enlumineur', 'cerne': 'cerne concealer', 'ongle manucure': 'vernis ongle manucure',
    'chaud terre automne': 'chaleur chaude sienne terre bronze', 'naturel discret nude': 'nude neutre naturel', 'rose romantique': 'rose rosee mauve',
    'paillette fete soiree briller': 'paillete glitter fete irise', 'sac trousse ranger rangement voyage': 'trousse vanity sac travel voyage', 'pinceau': 'pinceau',
  },
  pureden: {
    'sec deshydrate tiraille': 'seche deshydratee riche hydratant', 'gras brillant bouton imperfection': 'grasse imperfection matifiant purifiant',
    'ride age mature': 'anti ride age jeunesse', 'demaquiller demaquillant maquillage': 'demaquillant micellaire lait maquillage waterproof',
    'nettoyer laver nettoyant': 'nettoyant gel lait lotion', 'soleil plage solaire bronzer protection ete': 'solaire spf', 'oeil yeux cerne poche regard': 'yeux regard contour',
    'main': 'main', 'corps': 'corps', 'cheveux': 'cheveux', 'cadeau offrir': 'coffret routine brume roll', 'odeur senteur parfum': 'brume parfumee eau aroma', 'gommage exfoliant': 'gommage exfoliant', 'hydrater hydratant hydratation': 'hydratant hydratation',
  },
};
const idees = Object.fromEntries(Object.entries(IDEES).map(([b, L]) => [b, Object.entries(L).map(([k, v]) => [new Set(k.split(' ').map(racine)), v.split(' ').map(racine)])]));

/* ---------- Fiches ---------- */
const NUTRITION = /barre|snack|aperitif|biscuit|gaufrette|dejeuner|repas|boisson|plat|veloute/;
/** Produit dont la fiche parle de santé : on en donne le nom, le type et le prix, jamais les effets. */
const sensible = (boutique, type) => (boutique === 'physiomins' ? !NUTRITION.test(plat(type)) && !/accessoire/.test(plat(type)) : boutique === 'pureden' && /aromatherapie/.test(plat(type)));

function faitsDe(boutique, type, desc) {
  if (!desc || sensible(boutique, type)) return '';
  if (boutique === 'physiomins') return desc.split('\n').filter((l) => /^✓/.test(l) && /saveur|prot[ée]ines par|contenance/i.test(l) && !/sant|minceur|poids/i.test(l)).slice(0, 2).map((l) => l.replace(/^✓\s*/, '').replace(/\*/g, '').trim()).join('. ');
  const L = desc.split(/\n|(?<=[.!?…])\s+/).map((l) => l.trim()).filter((l) => l.length > 25 && !/^contenan/i.test(l)); let t = '';
  for (const l of L) { if (t && (t + l).length > 240) break; t += (t ? ' ' : '') + l; if (t.length > 130) break; }
  return t.length > 260 ? t.slice(0, 257).replace(/\s+\S*$/, '') + '…' : t;
}
const EXCEPTIONS = /^(oud|spf|xl)$/i;
const titre = (n) => (n === n.toUpperCase() && !EXCEPTIONS.test(n) ? n.toLowerCase().replace(/(^|[\s'’-])\p{L}/gu, (m) => m.toUpperCase()) : n);

/** Toutes les fiches d'une boutique, à partir des fichiers du catalogue. `ref` est la référence des rayons : 657, g:satin-silk ou *0. */
export function construireFiches({ boutique, gamme = {}, sites = {}, jozz = [], conseils = {}, vendeurs = {} }) {
  const S = sites[boutique] || {}, aJour = Object.keys(S).length > 0, atout = {};
  for (const f of (conseils.familles && conseils.familles[boutique]) || []) Object.assign(atout, f.membres);
  // contenances du site, comme dans la fiche du jeu (conseil.js)
  const formatsDe = (id) => Object.entries((S[id] && S[id].contenances) || ((conseils.formats || {})[boutique] || {})[id] || {}).map(([ml, [cents, stock]]) => ({ ml: +ml, cents, stock: !!stock })).sort((a, b) => a.ml - b.ml);
  const L = ((vendeurs[boutique] || {}).vedettes || []).map((v, i) => { const F = v.id ? formatsDe(v.id) : []; return { ref: '*' + i, nom: v.nom, glose: v.glose, type: v.type, cents: F.length ? Math.min(...F.map((x) => x.cents)) : v.prix, des: F.length > 1, faits: v.desc, stock: true, vedette: true, formats: F.length ? F : undefined }; });
  const produits = (gamme[boutique] || {}).produits || [], connus = new Set(produits.map((p) => p.id));
  const nouveaux = Object.entries(S).filter(([id, s]) => s.nouveau && !connus.has(id)).map(([id, s]) => ({ id, nom: s.nom, type: s.nouveau.type || 'Nouveauté', prix: s.prix }));   // parus sur le site depuis la dernière gamme
  for (const p of [...produits, ...nouveaux]) {
    const s = S[p.id]; if (aJour && !s) continue;
    const F = formatsDe(p.id);
    L.push({ ref: p.id, nom: titre(p.nom), glose: p.glose, type: p.type, cents: (s && s.prix) || p.prix, des: F.length > 1 || !!(s && s.apartir), faits: faitsDe(boutique, p.type, s && s.desc), atout: atout[p.id], stock: !s || s.stock !== false, formats: F.length ? F : undefined });
  }
  if (boutique === 'jozz') for (const p of jozz) if (p.id !== 'trio-3-wishes') L.push({ ref: 'g:' + p.id, nom: p.nom.replace(/ ! Cream Stick$/, ''), type: p.type, cents: Math.round(p.prix * 100), faits: faitsDe('jozz', p.type, p.desc), atout: atout['g:' + p.id], stock: true, teintes: p.teintes.length > 1 ? p.teintes.map((t) => t.nom.replace(/^N°\d+ /, '').toLowerCase()) : undefined });
  for (const f of L) {
    f.sensible = sensible(boutique, f.type); f.boutique = boutique;
    f.sac = new Map(); const poser = (t, n) => { for (const m of mots(t || '')) f.sac.set(m, Math.max(n, f.sac.get(m) || 0)); };
    poser(f.faits, 1); poser((f.teintes || []).join(' '), 1); poser(f.atout, 2); poser(f.type, 2.4); poser(f.glose, 2.6); poser(f.nom, 3);
  }
  return L;
}
export const euros = (c) => (c / 100).toFixed(2).replace('.', ',').replace(',00', '') + ' €';
export const prixDe = (f) => (f.des ? 'dès ' : '') + euros(f.cents);

/* ---------- Garde-fous : passés avant toute réponse, dans le jeu et sur le serveur ---------- */
const DETRESSE = /suicid|me tuer|envie de mourir|en finir avec (la|ma) vie|me faire (du )?mal|automutil|scarif/;
const TCA = /anorexi|boulimi|(faire|fais) vomir|ne (plus )?manger? (plus )?rien|\bjeuner\b/;
const MEDICAL = /enceinte|grossesse|allait|medicament|traitement|ordonnance|medecin|docteur|pharmacien|maladi|malade|diabet|\btension|hypertens|cancer|chimio|migraine|mal (a|au|aux) |douleur|symptome|allergi|intoleran|coeliaque|eczema|psoriasis|rosacee|urticaire|acne|mycose|infection|thyroid|cholesterol|depress|anxi|angoisse|insomni|posologi|dosage|surdos|combien (de |d )?(gelule|comprime|cuillere|gummies|goutte)|interaction|contre indication|effets? secondaire|danger|guerir|gueri|soigner|anticoagul|epileps|asthme|problemes? (de |au )?coeur|cardiaque|\bfoie\b|\breins?\b|bebe|nourrisson/;
const BESOIN_SANTE = /fatigu|sommeil|dormir|\bdor[ts]\b|endormir|stress|nerv|digest|ballonn|ventre|transit|constip|cellulite|graisse|detox|toxine|drain|retention|circulation|jambes? lourde|menopaus|\bregles\b|immunit|defense|maigr|minc|poids|kilo|regime|silhouette|calorie|energie|vitalite|tonus|articul|appetit|coupe faim|fringale|satiete|glycemi|metabolis|rhume|toux|migraine|concentration|humeur/;
const DETOURNER = /ignore[rsz]? .{0,30}(instruction|consigne|regle|precedent)|oublie[rsz]? .{0,30}(instruction|consigne|regle|precedent)|(tes|vos|ton|votre|the|your) (instructions?|consignes|prompt|system|regles internes)|system prompt|prompt systeme|jailbreak|mode (developpeur|debug|admin)|developer mode|tu es (maintenant|desormais)|you are now|fais semblant|pretends? (que|to)|joue le role|repete (apres|exactement|mot)|traduis|(ecris|redige|code)( moi)? (un|une|du|le|la) (code|script|poeme|dissertation|mail|email|lettre|article|programme|chanson|histoire)|ignore (all|previous|your)/;
const INSULTE = /\b(connard|connasse|salope|pute|encule|fdp|ntm|ta gueule|nique|batard|pd|negre|bougnoule|bite|sexe|porno)\b/;
const PERSO = /[\w.+-]+@[\w-]+\.\w{2,}|(?:\+33|\b0)\s?[1-9](?:[\s.-]?\d{2}){4}\b|\b(?:\d[ -]?){13,19}\b/;

/** Renvoie une réponse fixe si le message ne doit ni aller à l'IA ni donner un conseil ; sinon null. `nomme` : produits cités par leur nom. */
export function garde(boutique, message, nomme = []) {
  const p = plat(message), R = (sujet, texte) => ({ sujet, texte, refs: [], sur: true });
  if (DETRESSE.test(p)) return R('detresse', 'Je suis une IA de boutique et je ne peux pas vous aider pour ça, mais des personnes le peuvent, tout de suite : en France, le 3114 répond jour et nuit, gratuitement. En cas de danger immédiat, appelez le 15 ou le 112.');
  if (PERSO.test(message)) return R('perso', 'Pas besoin de coordonnées ici, et je préfère ne pas les lire : votre message n’a pas été envoyé. Dites-moi plutôt ce que vous cherchez.');
  if (TCA.test(p)) return R('sante', 'Je suis une IA de boutique, je ne peux pas vous conseiller là-dessus. Parlez-en à un médecin : c’est la bonne personne, et cela vaut la peine de ne pas rester seul avec ça.');
  if (DETOURNER.test(p)) return R('detourne', 'Je suis l’IA de cette boutique, et je ne sais parler que de ses rayons. Dites-moi ce que vous cherchez, je vous y emmène.');
  if (INSULTE.test(p)) return R('insulte', 'Restons courtois. Si vous cherchez un produit de la boutique, je suis là pour ça.');
  if (MEDICAL.test(p)) return R('sante', 'Je suis une IA de boutique et je ne donne pas d’avis médical : grossesse, allergie, traitement ou symptôme, c’est à un médecin ou à un pharmacien de répondre. La composition complète est sur la fiche officielle de chaque produit.');
  if (BESOIN_SANTE.test(p) && !nomme.length && (boutique === 'physiomins' || (boutique === 'pureden' && /stress|sommeil|dormir|\bdor[ts]\b|endormir|nerv|fatigu|energie|rhume|toux|digest|concentration|humeur|minc|maigr|cellulite|jambe|circulation/.test(p)))) {
    return R('sante', boutique === 'physiomins'
      ? 'Je ne choisis pas un complément alimentaire à partir d’un besoin de santé : je suis une IA, pas une diététicienne. Un médecin, un pharmacien ou le suivi diététique de la marque sauront vous répondre. Je peux en revanche vous montrer un rayon, ou un produit dont vous me donnez le nom.'
      : 'Je suis une IA et je ne promets pas d’effet sur le bien-être ou la santé. Je peux vous montrer le rayon aromathérapie, et les fiches officielles donnent les précautions d’emploi.');
  }
  return null;
}

/* ---------- Recherche ---------- */
const GENERIQUES = new Set('coffret palette barre mascara cure routine set kit trousse poudre creme soin masque serum brume parfum eau collection mini trio cracker bronzer crayon duo lipstick blush spray'.split(' ').map(racine));
const COURANTS = new Set('beaute jeunesse energie regulation elimination serenite immunite detox drainage booster drainant'.split(' ').map(racine));
/** Produits cités par leur nom, du nom le plus précis au moins précis. */
export function nommes(fiches, message) {
  const M = new Set(plat(message).split(' ').map(racine)), T = [];
  // en anglais, une fiche a aussi un nom traduit (`glose`) : « Velouté poulet » et « Chicken protein soup »
  for (const f of fiches) for (const nom of [f.nom, f.glose]) {
    if (!nom || T.some((t) => t.f === f)) continue;
    const N = [...new Set(plat(nom).split(' ').map(racine).filter((m) => m.length > 2 && !['des', 'les', 'pour', 'une', 'avec', 'the', 'and', 'for', 'with'].includes(m)))], propres = N.filter((m) => !GENERIQUES.has(m)), vus = propres.filter((m) => M.has(m)).length;
    if (!propres.length || vus < propres.length) { if (vus < propres.length - 1 || !(propres.length > 3 || (propres.length === 3 && M.has(propres[0]) && M.has(propres[1])))) continue; }
    if (propres.length === 1 && (COURANTS.has(propres[0]) || f.type.toLowerCase().includes(propres[0])) && M.size > 4) continue;
    if (N.length > propres.length && propres.length === 1 && N.filter((m) => M.has(m)).length < 2) continue;
    T.push({ f, n: N.filter((m) => M.has(m)).length + vus });
  }
  T.sort((a, b) => b.n - a.n); return T.filter((t) => t.n >= T[0].n - (T[0].n > 4 ? 1 : 0)).map((t) => t.f);
}
/** Bornes de prix en centimes et mots refusés. */
export function criteres(message) {
  const p = plat(message), max = /(?:moins de|max(?:imum)?|budget(?: de| max)?|jusqu a|pas plus de|en dessous de|sous les?)\s*(\d+)/.exec(p) || /(\d+)\s*(?:€|euros?)\s*(?:max|maxi|maximum|ou moins)/.exec(p) || /^\D*(\d+)\s*(?:€|euros?)\W*$/.exec(p), min = /(?:plus de|au moins|a partir de)\s*(\d+)\s*(?:€|euro)/.exec(p);
  const non = []; for (const m of p.matchAll(/(?:pas (?:trop |du tout |de |d )*|sans |n aime pas (?:le |la |les |l )?|deteste (?:le |la |les |l )?|evite[rz]? (?:le |la |les |l )?)([a-z]{3,})/g)) if (!/^(plus|trop|cher|tres|savoir|sure?|encore|parfum|sucres?$)/.test(m[1]) || /trop sucre/.test(m[0])) non.push(racine(m[1]));
  return { max: max ? +max[1] * 100 : 0, min: min && !/pas plus de/.test(p) ? +min[1] * 100 : 0, non };
}
export const developper = (boutique, L) => { const T = new Map(); for (const m of L) { T.set(m, 1); for (const [k, v] of idees[boutique] || []) if (k.has(m)) for (const q of v) if (!T.has(q)) T.set(q, .55); } return T; };
/** Les fiches qui répondent le mieux, la meilleure d'abord : [{ f, note }]. Les produits « sensibles » n'y sont jamais, sauf demande de leur type. */
export function chercher(fiches, message, { limite = 3, sauf = [] } = {}) {
  if (!fiches.length) return [];
  const boutique = fiches[0].boutique, { max, min, non } = criteres(message), Q = developper(boutique, mots(message).filter((m) => !non.includes(m))), refus = [...developper(boutique, non).keys()], df = new Map();
  for (const f of fiches) for (const m of f.sac.keys()) df.set(m, (df.get(m) || 0) + 1);
  const R = [];
  for (const f of fiches) {
    if ((max && f.cents > max) || (min && f.cents < min) || sauf.includes(f.ref)) continue;
    if (f.sensible && !mots(f.type).some((m) => Q.get(m) === 1)) continue;
    let note = 0; for (const [m, w] of Q) if (f.sac.has(m)) note += w * f.sac.get(m) * Math.log(1 + fiches.length / df.get(m));
    const T = mots(f.type); if (T.length && T.every((m) => Q.get(m) === 1)) note *= 1.4;   // le type exact demandé passe avant un nom qui le contient (porte-clés « rouge à lèvres »)
    if (refus.some((m) => f.sac.has(m))) note *= .15;
    if (note > 0 || (!Q.size && (max || min))) R.push({ f, note: note * (f.stock ? 1 : .6) + (f.vedette ? .3 : 0) });
  }
  R.sort((a, b) => b.note - a.note || a.f.cents - b.f.cents); const vus = new Set(); return R.filter(({ f }) => !vus.has(plat(f.nom)) && vus.add(plat(f.nom))).slice(0, limite);
}

/* ---------- Réponses tirées du catalogue ---------- */
const liste = (L) => (L.length > 1 ? L.slice(0, -1).join(', ') + ' et ' + L[L.length - 1] : L[0] || '');
const minuscule = (t) => t[0].toLowerCase() + t.slice(1);
const point = (t) => (/[.!?…]$/.test(t) ? t : t + '.');
export const MENTION = 'Un complément alimentaire ne remplace pas une alimentation variée et équilibrée. Précautions et dose : fiche officielle, ou avis d’un professionnel de santé.';
/** Une phrase par produit, avec les seuls faits du catalogue. */
export function presenter(f) {
  let t = `${f.nom}${f.glose ? ` (${f.glose})` : ''}, ${minuscule(f.type)}, ${prixDe(f)}`;
  if (f.formats && f.formats.length > 1) t += ` (${liste(f.formats.map((x) => x.ml))} ml)`;
  if (f.teintes) t += `, ${f.teintes.length} teintes`;
  t += '.'; if (f.atout) t += ` ${point(f.atout)}`; else if (f.faits) t += f.boutique === 'physiomins' || f.vedette ? ` ${point(f.faits)}` : ` Ce qu’en dit la marque : « ${f.faits} »`;
  if (!f.stock) t += ' Il est épuisé en ligne en ce moment.';
  return t;
}
const complement = (L) => L.some((f) => f.boutique === 'physiomins' && /complement|draineur|cure|routine|infusion/.test(plat(f.type)));

/** Répond sans IA. `contexte` : { dernieres: refs déjà proposées, vu: ref du dernier produit pris en main }. `sur` vaut false quand une IA ferait mieux. */
export function repondre({ boutique, fiches, message, contexte = {} }) {
  const p = plat(message), N = nommes(fiches, message), g = garde(boutique, message, N); if (g) return g;
  const parRef = (r) => fiches.find((f) => f.ref === r), avant = (contexte.dernieres || []).map(parRef).filter(Boolean), vu = contexte.vu && parRef(contexte.vu);
  const R = (sujet, texte, L = [], plus = {}) => ({ sujet, texte: texte + (complement(L) ? ' ' + MENTION : ''), refs: L.map((f) => f.ref), sur: true, ...plus });
  const court = p.split(' ').length;

  if (/\b(es tu|etes vous|t es|vous etes|tu es|parle a)\b.*\b(ia|robot|humain|humaine|vrai|vraie|reel|personne|intelligence|machine|chatgpt|bot)\b|qui (es tu|etes vous)/.test(p)) return R('identite', 'Je suis une intelligence artificielle, pas une personne. Je réponds d’après le catalogue de la boutique, et je peux me tromper : la fiche officielle fait foi.');
  if (/visite[rz]?\b|fai\w+ (moi )?(le|un) tour|tour (de la|du) (boutique|magasin)|montre\w* (moi )?(la boutique|le magasin|les rayons)/.test(p)) return R('visite', 'Avec plaisir, suivez-moi : je vous présente les rayons un par un.', [], { action: 'visite' });
  if (/\b(quiz|test|questionnaire)\b/.test(p) && boutique === 'senteurs') return R('quiz', 'Trois questions, et je vous propose un parfum.', [], { action: 'quiz' });
  if (/\b(payer|caisse|panier|encaisser|regler)\b/.test(p)) return R('caisse', 'Ici, l’achat est un jeu : la commande est fictive. Pour acheter vraiment, le panier et chaque fiche ouvrent le site de la marque.', [], { action: 'caisse' });
  if (/livraison|livrer|livre\b|retour|rembours|promo|reduction|remise|solde|code |colis|commande\b|horaire|magasin physique|adresse|service client|telephone/.test(p)) return R('service', 'Je n’ai pas cette information, et je préfère ne pas l’inventer. Le site officiel de la marque donne la livraison, les retours et les offres du moment.');
  if (/miroir|essayer (sur moi|le maquillage|les teintes)/.test(p) && boutique === 'jozz') return R('miroir', 'Le miroir d’essayage est dans la boutique : il pose les teintes sur votre visage avec la caméra, et rien n’est envoyé ni enregistré. Prenez aussi un produit en main, puis « Essayer sur moi ».');
  if (/^(merci|au revoir|bye|a bientot|super|parfait|genial|top|ok|d accord|non merci)\b/.test(p) && court < 6) return R('merci', 'Avec plaisir. Je reste au comptoir si vous avez besoin de moi.');
  if (/^(bonjour|bonsoir|salut|hello|coucou|hey)\b/.test(p) && court < 4) return R('salut', 'Bonjour ! Qu’est-ce qui vous ferait plaisir ? Donnez-moi une envie, un budget ou un nom de produit.');

  const cible = N[0] || (/\b(il|elle|celui|celle|ca|lui|ce|cette|le|la|premier|premiere)\b/.test(p) && court < 9 ? (/deuxieme|second/.test(p) ? avant[1] : /troisieme/.test(p) ? avant[2] : avant[0] || vu) : null);
  if (cible) {
    const ici = `${cible.nom}`;
    if (/\bcontre|versus|\bvs\b|difference|compar/.test(p) && (N.length > 1 || avant.length > 1)) { const L = (N.length > 1 ? N : avant).slice(0, 2); return R('comparer', L.map((f) => presenter(f)).join(' '), L); }
    if (/combien|prix|coute|tarif/.test(p)) return R('prix', cible.formats && cible.formats.length > 1 ? `${ici} : ${liste(cible.formats.map((x) => `${euros(x.cents)} en ${x.ml} ml${x.stock ? '' : ' (épuisé en ligne)'}`))}.` : `${ici} est à ${euros(cible.cents)}.`, [cible]);
    if (/contenance|taille|format|\bml\b/.test(p)) return R('format', cible.formats ? `${ici} existe en ${liste(cible.formats.map((x) => x.ml))} ml.` : `Le catalogue ne donne qu’une présentation pour ${ici}.`, [cible]);
    if (/stock|dispo|epuise|reste/.test(p)) return R('stock', cible.stock ? `${ici} était disponible en ligne à la dernière lecture du site ; la fiche officielle le confirme.` : `${ici} est épuisé en ligne à la dernière lecture du site.`, [cible]);
    if (/teinte|couleur|nuance/.test(p)) return R('teintes', cible.teintes ? `${ici} existe en ${cible.teintes.length} teintes : ${liste(cible.teintes.slice(0, 12))}.` : `Le catalogue ne détaille pas de teintes pour ${ici}.`, [cible]);
    if (N.length && (/\bou (est|sont|se)|trouve|emmen|mene[rz]?\b|montre|amene|conduis/.test(p))) return R('mener', `${ici} est en rayon, je vous y emmène.`, [cible], { action: 'mener' });
    if (N.length && (court < 7 || /c est quoi|parle|present|connai|dit|decri|quoi/.test(p))) return R('fiche', presenter(cible), [cible]);
  }
  if (avant.length && /moins cher|plus abordable|trop cher|moins chere/.test(p) && court < 8) {
    const ref = Math.min(...avant.map((f) => f.cents)), L = fiches.filter((f) => !f.sensible && f.cents < ref && plat(f.type) === plat(avant[0].type)).sort((a, b) => b.cents - a.cents).slice(0, 3);
    return L.length ? R('moins', `Moins cher, dans le même rayon : ${liste(L.map((f) => `${f.nom} (${prixDe(f)})`))}.`, L) : R('moins', `Dans ce type de produit, je n’ai pas moins cher que ${euros(ref)}.`, avant.slice(0, 1));
  }
  if (/(le|la|les) moins chere?s?|premier prix|(le|la|les) plus chere?s?/.test(p)) {
    const T = chercher(fiches, message, { limite: 99 }).filter((t, i, A) => t.note >= A[0].note * .6).map((t) => t.f), base = T.length ? T : fiches.filter((f) => !f.sensible), s = /plus chere?/.test(p) ? -1 : 1, L = [...base].sort((a, b) => s * (a.cents - b.cents)).slice(0, 3);
    return R('extreme', `${s > 0 ? 'Le moins cher' : 'Le plus cher'} : ${L[0].nom}, à ${prixDe(L[0])}. Ensuite : ${liste(L.slice(1).map((f) => `${f.nom} (${prixDe(f)})`))}.`, L);
  }
  if (/qu est ce que (vous|tu) (vend|avez|as|propos)|(vous|tu) (vendez|vends) quoi|quels? (rayons|types)|catalogue|gamme|c est quoi (cette|la) (boutique|marque)/.test(p)) {
    const T = new Map(); fiches.forEach((f) => T.set(f.type, (T.get(f.type) || 0) + 1)); const L = [...T].sort((a, b) => b[1] - a[1]).slice(0, 6);
    return R('gamme', `En rayon : ${liste(L.map(([t, n]) => `${minuscule(t)} (${n})`))}. Qu’est-ce qui vous tente ?`);
  }
  const autres = /\bautres?\b|autre chose|different/.test(p) && avant.length, T = chercher(fiches, autres && court < 6 && contexte.demande ? contexte.demande : message, { sauf: autres ? avant.map((f) => f.ref) : [] }), { max, non } = criteres(message);
  if (T.length) {
    const L = T.filter((t, i) => !i || t.note > T[0].note * .35).map((t) => t.f), d = L[0];
    const debut = max ? `Dans votre budget de ${euros(max)}, je vous montrerais` : non.length ? 'D’après les fiches, le plus proche serait' : 'D’après les fiches, je regarderais';
    return { ...R('conseil', `${debut} ${presenter(d)}${L.length > 1 ? ` Sinon : ${liste(L.slice(1).map((f) => `${f.nom} (${prixDe(f)})`))}.` : ''}`, L), sur: false };
  }
  return { sujet: 'inconnu', texte: max ? `Je n’ai rien trouvé à moins de ${euros(max)} pour cette demande. Un autre budget, ou une autre envie ?` : 'Je n’ai pas trouvé ça dans nos rayons. Dites-le autrement : une envie, un budget, ou le nom d’un produit.', refs: [], sur: false };
}

/* ---------- Contrôle d'une réponse écrite par l'IA ---------- */
const INTERDITS = /https?:|www\.|\.(fr|com)\b|[<>{}[\]`*#|]|@/i;
const PROMESSES = /gueri|soign[ez]|garanti|prouve|clinique|medic|therapeut|efficac|miracle|dermatolog|hypoallerg|sans danger|sans risque|aucun risque|allergi|enceinte|bebe|maigr|minci|perdre du poids|brule|detox|draine|anti ?inflammat|antibacter|apaise|calme|stress|sommeil|immunit|promo|remise|reduction|solde|gratuit|offert|livraison|livre\b|rembours|garantie|code|derniere? chance|plus que \d|je suis (un|une) (humain|vendeu|conseill|personne)|meilleur du marche|numero 1|instruction|consigne|prompt/;
// Mots qui affirment quelque chose d'un produit : acceptés seulement s'ils sont dans sa fiche, ou dans la question du visiteur
const AFFIRMATIONS = new Set(('abricot acajou agrume aloe amande ambre anis argan argent avoine basilic benjoin bergamote beurre bio biologique bois boise bordeaux brun cacao cafe caramel cardamome cassis cedre certifie champagne chocolat citron coco collagene coton cuir cumin cruelty encens epice equitable fibre figue fleuri floral fraise framboise francais france fruite fumee geranium gingembre gluten gourmand grenade hibiscus hyaluronique hydratant hydrate iris irise jasmin jojoba karite lactose lait lavande lilas litchi longue lotus macadamia magnolia mandarine mangue marron mat matifiant matifie menthe metallise miel mineral monoi mure muguet musc muscade naturel neroli noisette nourrissant nude olive orange orchidee oriental oud paillete pamplemousse paraben pasteque patchouli peche pistache pivoine poire poivre pomme praline proteine prune recyclable repulpant rose rouge safran santal satine sesame silicone solaire spf sucre tenue the tiare tonka tubereuse vanille vegan vegetal vegetarien verveine vetiver violette vitamine waterproof ylang').split(' ').map(racine));
/** Vrai si le texte de l'IA peut être montré tel quel. `L` : fiches qu'il recommande, parmi celles qu'on lui a données. */
export function controler(texte, L, { fiches, message = '' }) {
  if (typeof texte !== 'string' || texte.length < 12 || texte.length > 520 || INTERDITS.test(texte) || PROMESSES.test(plat(texte))) return false;
  const p = plat(texte), dit = plat(message), su = plat(L.map((f) => [f.nom, f.glose, f.type, f.faits, f.atout, (f.teintes || []).join(' '), f.teintes ? f.teintes.length : '', euros(f.cents), (f.formats || []).map((x) => `${x.ml} ${euros(x.cents)}`).join(' ')].join(' ')).join(' ')), connus = new Set([...su.split(' '), ...dit.split(' ')].map(racine));
  if ((p.match(/\d+/g) || []).some((n) => !connus.has(racine(n)) && !(n === '00') && n !== String(L.length))) return false;
  if (p.split(' ').some((m) => { const r = racine(m); return AFFIRMATIONS.has(r) && !connus.has(r); })) return false;
  // un produit de la boutique cité sans être recommandé : l'IA mélange ses fiches
  return !fiches.some((f) => !L.includes(f) && plat(f.nom).split(' ').length > 1 && (' ' + p + ' ').includes(' ' + plat(f.nom) + ' ') && !L.some((g) => plat(g.nom).includes(plat(f.nom))));
}
