// Bandeaux du haut (« top bar ») des sites des marques, affichés dans les vitrines de la ville.
// Ils sont relus sur les sites : une offre retirée du site disparaît aussi de la vitrine, et rien n'est affiché si le site ne répond pas.
export type Boutique = "senteurs" | "physiomins" | "jozz" | "pureden";
export type Bandeaux = Partial<Record<Boutique, string[]>>;

type Source = { url: string; repere: string; messages: RegExp };

// `repere` : texte qui annonce le bandeau dans la page ; `messages` : un message par correspondance.
// Les Senteurs Gourmandes n'ont que des liens dans leur bandeau : la vitrine garde ses messages permanents.
export const SOURCES: Partial<Record<Boutique, Source>> = {
  physiomins: {
    url: "https://www.physiomins.com/",
    repere: 'id="saito-topbar"',
    messages: /<li class="saito-topbar__slide[^>]*>([\s\S]*?)<\/li>/g,
  },
  jozz: {
    url: "https://jozzbeauty.com/",
    repere: 'id="wpfront-notification-bar"',
    messages: /<div class="wpfront-message[^>]*>([\s\S]*?)<\/div>/g,
  },
  pureden: {
    url: "https://pureden.fr/",
    repere: 'class="header-above-center',
    messages: /<div class="header-text">([\s\S]*?)<\/div>/g,
  },
};

const APRES_REPERE = 8_000; // le bandeau tient dans les 8 000 caractères qui suivent son repère
const PAGE_MAX = 600_000;
const DELAI = 6_000;
export const DUREE_CACHE = 30 * 60_000;

const ENTITES: Record<string, string> = { amp: "&", nbsp: " ", quot: '"', apos: "'", rsquo: "’", lsquo: "‘", laquo: "«", raquo: "»", euro: "€", eacute: "é", egrave: "è", agrave: "à", hellip: "…", ndash: "–", mdash: "—", lt: "<", gt: ">" };
const caractere = (n: number) => (n > 31 && n <= 0x10ffff ? String.fromCodePoint(n) : " ");

function enTexte(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(svg|script|style|a|button)\b[\s\S]*?<\/\1>/g, " ") // icônes et boutons « Découvrir l'offre »
    .replace(/<span class="[^"]*--short">[\s\S]*?<\/span>/g, " ") // version courte, pour téléphone, du même message
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (tout, dec, hex, nom) => (dec ? caractere(+dec) : hex ? caractere(parseInt(hex, 16)) : ENTITES[nom] ?? tout))
    .replace(/\s+/g, " ")
    .replace(/^[\s·|–-]+|[\s·|]+$/g, "");
}

const MOIS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];

/** Vrai si le message annonce lui-même une fin déjà passée (« jusqu'au 30 novembre 2026 »). */
export function estPerime(message: string, maintenant: Date): boolean {
  const m = message.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().match(/jusqu.?au (?:\w+ )?(\d{1,2})(?:er)? ([a-z]+)(?: (\d{4}))?/);
  const mois = m ? MOIS.indexOf(m[2]) : -1;
  if (!m || mois < 0) return false;
  let fin = Date.UTC(m[3] ? +m[3] : maintenant.getUTCFullYear(), mois, +m[1] + 1);
  // sans année : « jusqu'au 5 janvier », lu en décembre, parle de l'année suivante
  if (!m[3] && maintenant.getTime() - fin > 180 * 86_400_000) fin = Date.UTC(maintenant.getUTCFullYear() + 1, mois, +m[1] + 1);
  return fin <= maintenant.getTime();
}

export function extraire(boutique: Boutique, html: string, maintenant = new Date()): string[] {
  const s = SOURCES[boutique];
  const debut = s ? html.indexOf(s.repere) : -1;
  if (!s || debut < 0) return [];
  const textes = [...html.slice(debut, debut + APRES_REPERE).matchAll(s.messages)].map((m) => enTexte(m[1]));
  return [...new Set(textes)].filter((t) => t.length >= 8 && t.length <= 160 && !estPerime(t, maintenant)).slice(0, 4);
}

/** Lit la page jusqu'au bandeau seulement : il est en haut, le reste (jusqu'à 700 Ko) ne sert à rien. */
async function lireDebut(s: Source): Promise<string> {
  const res = await fetch(s.url, { headers: { Accept: "text/html", "User-Agent": "Mozilla/5.0 (compatible; VilleNovi/1.0)" }, signal: AbortSignal.timeout(DELAI) });
  if (!res.ok || !res.body) throw new Error(`${s.url} : ${res.status}`);
  const lecteur = res.body.getReader();
  const decodeur = new TextDecoder();
  let html = "";
  let debut = -1;
  while (html.length < PAGE_MAX) {
    const { done, value } = await lecteur.read();
    if (done) break;
    const avant = html.length;
    html += decodeur.decode(value, { stream: true });
    if (debut < 0) debut = html.indexOf(s.repere, Math.max(0, avant - s.repere.length));
    if (debut >= 0 && html.length > debut + APRES_REPERE) break;
  }
  await lecteur.cancel().catch(() => {});
  return html;
}

export async function lireBandeaux(): Promise<Bandeaux> {
  const noms = Object.keys(SOURCES) as Boutique[];
  const lus = await Promise.allSettled(noms.map(async (b) => extraire(b, await lireDebut(SOURCES[b]!))));
  const resultat: Bandeaux = {};
  lus.forEach((r, i) => {
    if (r.status === "fulfilled") resultat[noms[i]] = r.value;
    else console.warn("ville-bandeaux:", r.reason instanceof Error ? r.reason.message.slice(0, 160) : "erreur");
  });
  return resultat;
}
