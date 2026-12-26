// Noms de produits étrangers dits au micro : Whisper écrit « ne l'y pas faire » pour « The Lip Affair ».
// On compare les sons, pas les lettres, et on remet le vrai nom si la ressemblance est nette. Fonctions pures, tests : src/lib/ville-ecoute-noms.test.ts.
// Seule la partie étrangère du nom compte (« Blooming Crush » dans « Blooming Crush Palette ») : le reste, Whisper l'écrit bien.

const mots = (t) => t.normalize('NFC').match(/[\p{L}\d]+/gu) || [];
const nu = (m) => m.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Suite de sons d'un mot lu à la française. Une lettre par son : A E I O U voyelles, N voyelle nasale, S « ch », J « j ». */
export function sons(mot) {
  let s = mot.toLowerCase().replace(/œ/g, 'e').replace(/[éèêë]/g, 'E').replace(/[îï]/g, 'I').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (s.length > 2) s = s.replace(/(?<=[a-zEI])(?:e?nt$|es$|e$)/, (f) => (f === 'ent' || f === 'nt' ? 'nt' : '')).replace(/(?<=[aeiouyEI][a-z]*)[tdpxszg]+$/, mot.match(/e?s?$/)[0].startsWith('e') ? '$&' : '');
  return s.replace(/sch|tch|ch|sh/g, 'S').replace(/ph/g, 'f').replace(/qu|ck|q|c(?![eiyE])/g, 'k').replace(/c/g, 's').replace(/gu(?=[eiyE])/g, 'G').replace(/ge(?=[ao])|g(?=[eiyE])|j/g, 'J').replace(/G/g, 'g').replace(/x/g, 'ks')
    .replace(/eau|au/g, 'O').replace(/ou|w/g, 'U').replace(/oi/g, 'UA').replace(/ai|ei|ay|ey/g, 'E').replace(/eu/g, 'E').replace(/ill/g, 'I')
    .replace(/[aeiouyE][nm](?![aeiouyEInm])/g, 'N').replace(/h/g, '').replace(/a/g, 'A').replace(/e/g, 'E').replace(/[iy]/g, 'I').replace(/o/g, 'O').replace(/u/g, 'U').replace(/(.)\1+/g, '$1');
}

const VOYELLES = 'AEIOUN', PROCHES = ['pb', 'td', 'kg', 'fv', 'szSJ', 'lr', 'nm', 'EA', 'EI', 'OU', 'OA', 'NA', 'NE', 'NO', 'EO', 'EU', 'Nn', 'Nm'];
const change = (a, b) => (a === b ? 0 : PROCHES.some((p) => p.includes(a) && p.includes(b)) ? .4 : VOYELLES.includes(a) && VOYELLES.includes(b) ? .6 : 1);
const saut = (a) => (VOYELLES.includes(a) ? .6 : 'tdszpr'.includes(a) ? .7 : 1);
// Coûts calculés une fois : la comparaison tourne des milliers de fois par phrase
const CHANGE = new Float32Array(128 * 128), SAUT = new Float32Array(128);
for (let i = 48; i < 123; i++) { SAUT[i] = saut(String.fromCharCode(i)); for (let j = 48; j < 123; j++) CHANGE[i * 128 + j] = change(String.fromCharCode(i), String.fromCharCode(j)); }
const T = new Float32Array(400);
/** Ressemblance de deux suites de sons, de 0 à 1. En dessous de `min`, renvoie 0 sans finir le calcul. */
export function ressemblance(a, b, min = 0) {
  const n = a.length, m = b.length, long = Math.max(n, m, 1), trop = (1 - min) * long + 1e-6; if (Math.abs(n - m) * .6 > trop || m >= T.length) return 0;
  T[0] = 0; for (let j = 0; j < m; j++) T[j + 1] = T[j] + SAUT[b.charCodeAt(j)];
  for (let i = 0; i < n; i++) {
    const x = a.charCodeAt(i), sx = SAUT[x]; let coin = T[0], bas = T[0] += sx;
    for (let j = 0; j < m; j++) { const y = b.charCodeAt(j), haut = T[j + 1], v = Math.min(coin + CHANGE[x * 128 + y], haut + sx, T[j] + SAUT[y]); coin = haut; T[j + 1] = v; if (v < bas) bas = v; }
    if (bas > trop) return 0;
  }
  return 1 - T[m] / long;
}

// Mots étrangers que Whisper écrit bien, ou trop courants pour désigner un produit à eux seuls
const COURANTS = new Set('a set trio mini bronzer cracker eyeliner liner vanity mascara gloss black lipstick highlighter sculpt wild'.split(' '));
/** Prépare les noms étrangers d'une boutique. `dits` : catalogue/prononciations.json. */
export function preparerNoms(noms, dits) {
  const T = new Map();
  for (const nom of noms) {
    const L = mots(nom), etranger = L.map((m) => Object.hasOwn(dits, nu(m))); let suites = [], s = [];
    L.forEach((m, i) => { if (etranger[i]) s.push(m); else if (s.length) { suites.push(s); s = []; } }); if (s.length) suites.push(s);
    for (let S of suites) {
      while (S.length > 1 && ['the', 'a', 'set', 'mini'].includes(nu(S[0]))) S = S.slice(1); while (S.length > 1 && nu(S.at(-1)) === 'set') S = S.slice(0, -1);
      if (S.every((m) => COURANTS.has(nu(m)))) continue;
      const cle = S.join(' '), avant = L[L.indexOf(S[0]) - 1], lu = (f) => S.map(f).join('').replace(/(.)\1+/g, '$1');
      T.set(cle, { nom: cle, n: S.length, the: avant === 'The', plats: S.map(nu), formes: [...new Set([lu((m) => sons(dits[nu(m)])), lu(sons)])] });
    }
  }
  return [...T.values()].filter((e) => e.formes[0].length >= 5);
}

const OUTILS = `a ai as au aux avec avez avoir avons ca car ce cela ces cet cette ceux chez comme comment dans de des dire dit dois doit donc du elle elles en encore es est et etait ete etes etre eu eux fait faire faites faut fois font il ils j je jour l la laquelle le lequel les leur leurs lui m ma madame mais me meme merci mes moi moins mon monsieur n ne ni non nos notre nous on ont ou oui par parce pas petit petite peu peut peux plus pour pourquoi pouvez prendre puis qu quand que quel quelle quelles quels qui quoi rien s sa sans se sera ses si soit son sont sous suis sur t ta te tes toi ton tous tout toute toutes tres trop tu un une va vais vas veux vers veut vient vois voir vos votre voudrais vous vu y
aller amie ami autre aussi bien bon bonjour bonne cherche chose combien coute creer cree demain dernier dessous dessus deux apres avant entre fete fille fils gens grand grande hier homme femme ici juste la-bas lait maintenant maison mari matin mettre montrer oublie parler parti partir passer personne place porter premier prix quelque quelques soir soeur frere mere pere temps toujours trois trouve trouver venir vie ville voila vraiment
bronzer blush eye eyeliner for gift gloss highlighter i liner lipstick mascara mini my set the trio`.split(/\s+/);
/** Mots courants : ceux de tous les jours et ceux des `phrases` du catalogue, moins les mots étrangers. */
export const motsUsuels = (phrases, dits) => new Set([...phrases.flatMap(mots).map(nu).filter((m) => !Object.hasOwn(dits, m)), ...OUTILS]);

/** Plus un nom est court, plus il doit ressembler. Si tous les mots entendus sont français, il faut presque le même son. */
const seuil = (n, usuel) => (usuel ? .92 : n <= 6 ? .86 : n <= 9 ? .79 : .74);

/** Remet les noms étrangers mal entendus. Le reste de la phrase ne change pas. */
export function retablir(texte, noms, { usuels, dits }) {
  // chaque mot entendu est lu à la française, et à l'anglaise s'il est connu ; « & » vaut « and »
  const M = [...texte.matchAll(/[\p{L}\d]+|&/gu)].map((m) => { const p = m[0] === '&' ? 'and' : nu(m[0]), fr = sons(m[0] === '&' ? 'and' : m[0]); return { d: m.index, f: m.index + m[0].length, nu: p, fr, en: Object.hasOwn(dits, p) ? sons(dits[p]) : fr, usuel: usuels.has(p) || usuels.has(p.replace(/e?s$/, '')) }; }), P = [];
  const colle = (F, k) => F.map((m) => m[k]).join('').replace(/(.)\1+/g, '$1');
  const F = []; for (let n = 1; n <= 9; n++) for (let i = 0; i + n <= M.length; i++) { const L = M.slice(i, i + n), fr = colle(L, 'fr'), en = colle(L, 'en'), usuel = L.every((m) => m.usuel); if (fr.length > 4 && !(usuel && n === 1)) F.push({ i, j: i + n, s: fr === en ? [fr] : [fr, en], usuel }); }   // un mot français seul est déjà bien écrit
  const fenetres = (n) => F.filter((f) => f.j - f.i <= n);
  for (const e of noms) {
    const deja = M.findIndex((_, i) => e.plats.every((p, k) => M[i + k]?.nu === p)); if (deja >= 0) { P.push({ e, i: deja, j: deja + e.n, note: 2, exact: true }); continue; }
    for (const f of fenetres(e.n + 3)) {
      if (Math.abs(f.s[0].length - e.formes[0].length) > 5) continue;
      const min = seuil(e.formes[0].length, f.usuel); let note = 0; for (const x of e.formes) for (const y of f.s) note = Math.max(note, ressemblance(x, y, min));
      if (note >= min) P.push({ e, i: f.i, j: f.j, note });
    }
  }
  const rang = (p) => p.note + (p.j - p.i) * .04;
  P.sort((a, b) => rang(b) - rang(a) || b.e.nom.length - a.e.nom.length);   // à peu près égal, le nom le plus long l'emporte
  // un nom bien écrit reste, sauf s'il fait partie du nom retrouvé (« Dolls Estiva » : « Estiva », puis « Dolce Estiva »)
  const pris = [], gene = (p, q) => p.i < q.j && q.i < p.j && !(q.exact && p.e.n > q.e.n && q.e.plats.every((m) => p.e.plats.includes(m)));
  for (const p of P) if (!pris.some((q) => gene(p, q))) pris.push(p);
  let r = texte;
  for (const { e, i, j } of pris.filter((q) => !q.exact).sort((a, b) => b.i - a.i)) {
    const the = e.the && i > 0 && /^(?:[nsdlz]e|the)$/.test(M[i - 1].nu);   // « ne l'y pas faire » : « ne » est le « The » de « The Lip Affair »
    r = r.slice(0, M[the ? i - 1 : i].d) + (the ? 'The ' : '') + e.nom + r.slice(M[j - 1].f);
  }
  return r;
}
