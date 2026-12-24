// Règles du salon de la ville (multijoueur) : tout ce qui arrive d'un visiteur passe par ici.
// Fonctions pures, sans dépendance à Cloudflare, testées dans regles.test.ts.

/** Distance (m) jusqu'à laquelle un message écrit est transmis : au-delà, il n'est envoyé à personne. */
export const PORTEE_CHAT = 22;
/** Distance (m) au-delà de laquelle deux navigateurs n'ont aucune raison de négocier une liaison vocale. */
export const PORTEE_VOIX = 45;
/** Rayon (m) autour de la fontaine où applaudir ensemble lance le feu d'artifice. */
export const RAYON_FONTAINE = 11;

export const GESTES = ["salut", "bravo", "danse", "coeur", "rire", "pouce", "montre", "reverence"] as const;
export type Geste = (typeof GESTES)[number];

/** Nombre de choix pour chaque trait du personnage : tenue, veste, peau, cheveux, coiffure, écharpe, bonnet. */
export const TRAITS = [3, 9, 5, 6, 4, 5, 2] as const;

const LIMITE = 30; // la ville est un carré de 60 m
const nombre = (v: unknown, min: number, max: number): number | null =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : null;
const deux = (v: number) => Math.round(v * 100) / 100;

export type Position = { x: number; z: number; gy: number; yaw: number; seat: 0 | 1 };

export function lirePosition(m: Record<string, unknown>): Position | null {
  const x = nombre(m.x, -LIMITE, LIMITE);
  const z = nombre(m.z, -LIMITE, LIMITE);
  const gy = nombre(m.gy, -2, 5);
  const yaw = nombre(m.yaw, -1e6, 1e6);
  if (x === null || z === null || gy === null || yaw === null) return null;
  return { x: deux(x), z: deux(z), gy: deux(gy), yaw: deux(Math.atan2(Math.sin(yaw), Math.cos(yaw))), seat: m.seat ? 1 : 0 };
}

export function lireApparence(v: unknown): number[] | null {
  if (!Array.isArray(v) || v.length !== TRAITS.length) return null;
  return v.every((n, i) => Number.isInteger(n) && n >= 0 && n < TRAITS[i]) ? (v as number[]) : null;
}

export const lireGeste = (v: unknown): Geste | null => (GESTES.includes(v as Geste) ? (v as Geste) : null);

/** Référence d'un produit, jamais un texte libre : le jeu ignore celles qu'il ne connaît pas. */
export const lireProduit = (v: unknown): string | null =>
  typeof v === "string" && /^[a-z]{2,16}\/[rgn][a-z0-9.-]{1,60}$/.test(v) ? v : null;

/** Code d'un salon privé, tiré au hasard par le jeu : 10 caractères, impossible à deviner. */
export const lireCode = (v: string | null): string | null => (v && /^[a-z0-9]{10}$/.test(v) ? v : null);

/** Négociation WebRTC : on ne relaie que les champs attendus. */
export function lireSignal(v: unknown): Record<string, unknown> | null {
  if (!v || typeof v !== "object") return null;
  const d = v as Record<string, Record<string, unknown>>;
  if (d.desc) {
    const { type, sdp } = d.desc;
    return (type === "offer" || type === "answer") && typeof sdp === "string" ? { desc: { type, sdp } } : null;
  }
  if (d.cand) {
    const { candidate, sdpMid, sdpMLineIndex, usernameFragment } = d.cand;
    return typeof candidate === "string" ? { cand: { candidate, sdpMid, sdpMLineIndex, usernameFragment } } : null;
  }
  if ((d.veux as unknown) === true) return { veux: true };
  if ((d.fin as unknown) === true) return { fin: true };
  return null;
}

/* ---------- Modération des textes ---------- */

const MASQUE = "***";
// Mots entiers (« con » ne doit pas toucher « conseil » ni « console »).
const GROS_MOTS =
  "connards?|connasses?|cons?|connes?|putes?|putains?|salopes?|salauds?|encules?|enculees?|enfoires?|batards?|merdes?|bites?|couilles?|chattes?|niquer?|nique|ntm|fdp|tg|pd|ta gueule|branleurs?|poufiasses?|trouduc|mongols?|fuck(?:ing|er|ers)?|shit|bitch(?:es)?|asshole|cunt|dick|pussy|whore|slut";
// Injures haineuses et menaces : le message entier est refusé.
const HAINE =
  "negres?|negros?|bougnoules?|bicots?|youpins?|feujs?|chinetoques?|tapettes?|tarlouzes?|gouines?|travelos?|nazis?|hitler|heil|nigg(?:er|a)s?|fagg?ots?|kikes?|suicide toi|va te pendre|je vais te tuer|kill yourself|kys|viol(?:er|e)? toi|sale (?:noir|arabe|juif|blanc|gay|musulman)e?";
const REMPLACER: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s", "!": "i" };

/**
 * Version simplifiée d'un texte, caractère pour caractère : accents retirés, « 3 » lu « e », etc.
 * Elle garde la même longueur que l'original, pour masquer au bon endroit.
 */
function simplifier(texte: string[]): string {
  return texte
    .map((c) => {
      const s = c.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
      const r = REMPLACER[s] ?? s;
      return r.length === 1 ? r : " ";
    })
    .join("");
}

const mots = (liste: string) => new RegExp(`(?<![a-z])(?:${liste})(?![a-z])`, "g");
/** « c.o.n.n.a.r.d » ou « connnnard » : lettres séparées par des signes, ou répétées (lues doubles, puis simples). */
function variantes(s: string): string[] {
  const colle = s.replace(/(?<=\b[a-z])[ ._*-]+(?=[a-z]\b)/g, "");
  return [s, colle, colle.replace(/([a-z])\1{2,}/g, "$1$1"), colle.replace(/([a-z])\1{2,}/g, "$1")];
}
const contient = (liste: string, s: string) => variantes(s).some((v) => mots(liste).test(v));

export function nettoyer(brut: unknown, max: number): string {
  return typeof brut === "string"
    ? Array.from(brut.normalize("NFC").replace(/[\p{C}\p{Zl}\p{Zp}]/gu, " ").replace(/\p{M}{3,}/gu, "").replace(/\s+/g, " ").trim()).slice(0, max).join("")
    : "";
}

export type Verdict = { texte: string; refus?: "vide" | "haine" };

/** Message du chat : injures masquées, liens et coordonnées retirés, propos haineux refusés. */
export function modererMessage(brut: unknown): Verdict {
  let t = nettoyer(brut, 200);
  if (!t) return { texte: "", refus: "vide" };
  t = t
    .replace(/[\w.+-]+\s?(?:@|\(at\)|\[at\])\s?[\w-]+(?:\.[\w-]+)+/gi, "[adresse masquée]")
    .replace(/(?:https?:\/\/|www\.)\S+/gi, "[lien masqué]")
    .replace(/\b[\w-]+(?:\.[\w-]+)*\.(?:com|fr|net|org|io|gg|me|ru|xyz|co|be|ch|ly|tv|app|dev|link|site|online|shop)\b(?:\/\S*)?/gi, "[lien masqué]")
    .replace(/(?:\+|00)?\d(?:[\s.-]?\d){8,13}/g, "[numéro masqué]");
  const lettres = Array.from(t);
  const simple = simplifier(lettres);
  if (contient(HAINE, simple)) return { texte: "", refus: "haine" };
  for (const m of simple.matchAll(mots(GROS_MOTS))) {
    for (let i = 0; i < m[0].length; i++) lettres[m.index + i] = i ? "" : MASQUE;
  }
  t = lettres.join("");
  // Contournement par des signes ou des lettres répétées : on ne sait plus où masquer, on masque tout.
  if (contient(GROS_MOTS, simplifier(Array.from(t.replaceAll(MASQUE, " "))))) t = MASQUE;
  return { texte: t };
}

const RESERVES = /lucas|troteseil|admin|moder|support|officiel|novi|physiomins|jozz|pur ?eden|senteurs/;

/** Pseudo : lettres, chiffres, espace, tiret et point ; injures et noms réservés deviennent « Visiteur ». */
export function modererPseudo(brut: unknown, pris: ReadonlySet<string> = new Set()): string {
  let n = nettoyer(brut, 40).normalize("NFKC").replace(/[^\p{L}\p{N} _.-]/gu, "").replace(/\s+/g, " ").trim();
  n = Array.from(n).slice(0, 16).join("").trim();
  const s = simplifier(Array.from(n));
  const serre = s.replace(/[^a-z]/g, "");
  if (!n || /\d{8,}/.test(n) || RESERVES.test(s) || RESERVES.test(serre) || [s, serre].some((v) => contient(HAINE, v) || contient(GROS_MOTS, v))) n = "Visiteur";
  if (!pris.has(n.toLowerCase())) return n;
  for (let i = 2; ; i++) {
    const suite = `${Array.from(n).slice(0, 13).join("").trim()} ${i}`;
    if (!pris.has(suite.toLowerCase())) return suite;
  }
}

/* ---------- Débit ---------- */

/** Seau à jetons : `max` d'avance, puis `parSeconde`. */
export class Debit {
  private jetons: number;
  private vu = 0;
  constructor(private readonly max: number, private readonly parSeconde: number) {
    this.jetons = max;
  }
  prendre(maintenant: number): boolean {
    if (this.vu) this.jetons = Math.min(this.max, this.jetons + ((maintenant - this.vu) / 1000) * this.parSeconde);
    this.vu = maintenant;
    if (this.jetons < 1) return false;
    this.jetons--;
    return true;
  }
}
