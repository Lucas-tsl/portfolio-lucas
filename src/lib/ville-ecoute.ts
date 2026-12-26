// Question au micro dans la ville : le son devient du texte avec Whisper (Workers AI), puis le jeu l'envoie au vendeur comme un message écrit.
// Ni le son ni le texte ne sont enregistrés ou écrits dans les journaux. Le quota est celui des vendeurs (table ville_ia).
import conseils from "../../public/ville/catalogue/conseils.json";
import envies from "../../public/ville/catalogue/envies.json";
import dits from "../../public/ville/catalogue/prononciations.json";
import { motsUsuels, preparerNoms, retablir } from "../../public/ville/js/ecoute-noms.js";
import type { Langue } from "./ville-langue";
import { BOUTIQUES, fichesDe, plafondDuMoment, propre, reserver, tropDemande, visiteurDe, type Boutique, type Env } from "./ville-vendeur";

export const MODELE_ECOUTE = "@cf/openai/whisper-large-v3-turbo";
/** Neurones par minute de son (developers.cloudflare.com/workers-ai/platform/pricing, décembre 2026) */
const MINUTE = 46.63;
const FREQ = 16000, ENTETE = 44, DUREE_MAX = 12.5, DELAI_MS = 9000;
export const TAILLE_MAX = ENTETE + DUREE_MAX * FREQ * 2;

export type Ecoute = { mode: "texte"; texte: string } | { mode: "rien" } | { mode: "non"; raison: "debit" | "quota" | "indisponible" };

export const lireBoutique = (b: unknown): Boutique | null => ((BOUTIQUES as readonly unknown[]).includes(b) ? (b as Boutique) : null);

/** Durée du son en secondes, ou null si ce n'est pas le fichier préparé par le jeu (WAV, mono, 16 kHz, 16 bits). */
export function dureeWav(son: ArrayBuffer): number | null {
  if (son.byteLength <= ENTETE || son.byteLength > TAILLE_MAX) return null;
  const d = new DataView(son), mot = (o: number) => String.fromCharCode(...new Uint8Array(son, o, 4));
  if (mot(0) !== "RIFF" || mot(8) !== "WAVE" || mot(12) !== "fmt " || mot(36) !== "data") return null;
  if (d.getUint16(20, true) !== 1 || d.getUint16(22, true) !== 1 || d.getUint32(24, true) !== FREQ || d.getUint16(34, true) !== 16) return null;
  if (d.getUint32(40, true) !== son.byteLength - ENTETE) return null;
  return (son.byteLength - ENTETE) / (FREQ * 2);
}

/** Les noms de produits de la boutique aident le modèle à bien les écrire. Il ne lit que 224 jetons. */
export function amorce(boutique: Boutique, langue: Langue = "fr"): string {
  const noms: string[] = [];
  for (const { nom } of fichesDe(boutique, langue)) if (!noms.includes(nom) && noms.join(", ").length + nom.length < 380) noms.push(nom);
  if (langue === "en") return `A customer is asking the shop assistant a question. Products: ${noms.join(", ")}.`;
  return `Un client pose une question au vendeur de la boutique. Produits : ${noms.join(", ")}.`;
}

// Phrases que Whisper invente quand il n'entend presque rien
const INVENTE = /sous-titr|amara\.org|radio-canada|merci d['’]avoir (regardé|écouté)|abonnez-vous|un client pose une question|subtitles? by|(thanks|thank you)( so much| very much)? for (watching|listening)|(like and|don.t forget to) subscribe|a customer is asking the shop|^\W*$/i;
export function nettoyer(texte: unknown): string {
  const t = propre(texte, 300);
  return INVENTE.test(t) || t.length < 2 ? "" : t;
}

/** Tous les textes d'un fichier de données. */
const textes = (o: unknown): string[] => (typeof o === "string" ? [o] : o && typeof o === "object" ? Object.values(o).flatMap(textes) : []);
let usuels: Set<string> | null = null;
const noms = new Map<Boutique, ReturnType<typeof preparerNoms>>();
/** Remet les noms de produits étrangers que Whisper a écrits comme il les entendait. En français seulement : la comparaison des sons suppose une phrase française. */
export function corrigerNoms(boutique: Boutique, texte: string): string {
  usuels ??= motsUsuels([...textes(envies), ...textes(conseils), ...BOUTIQUES.flatMap((b) => fichesDe(b).map((f) => f.nom))], dits);
  if (!noms.has(boutique)) noms.set(boutique, preparerNoms(fichesDe(boutique).map((f) => f.nom), dits));
  return retablir(texte, noms.get(boutique)!, { usuels, dits });
}

export async function ecouter(boutique: Boutique, son: ArrayBuffer, duree: number, env: Env, ip: string, langue: Langue = "fr"): Promise<Ecoute> {
  if (!env.AI || !env.DB) return { mode: "non", raison: "indisponible" };
  const visiteur = `ecoute:${visiteurDe(ip)}`;
  if (tropDemande(visiteur) || (env.VILLE_IA_DEBIT && !(await env.VILLE_IA_DEBIT.limit({ key: visiteur })).success)) return { mode: "non", raison: "debit" };
  if (!(await reserver(env.DB, Math.ceil((duree / 60) * MINUTE), plafondDuMoment(Number(env.VILLE_IA_PLAFOND) || 0), 0))) return { mode: "non", raison: "quota" };
  let minuterie: ReturnType<typeof setTimeout> | undefined;
  try {
    const sortie = await Promise.race([
      env.AI.run(MODELE_ECOUTE, { audio: Buffer.from(son).toString("base64"), task: "transcribe", language: langue, vad_filter: true, condition_on_previous_text: false, initial_prompt: amorce(boutique, langue) }),
      new Promise<never>((_, non) => { minuterie = setTimeout(() => non(new Error("délai dépassé")), DELAI_MS); }),
    ]);
    const texte = nettoyer((sortie as { text?: unknown })?.text);
    return texte ? { mode: "texte", texte: langue === "fr" ? corrigerNoms(boutique, texte) : texte } : { mode: "rien" };
  } catch (error) {
    const m = error instanceof Error ? error.message : "";
    console.error("ville-ecoute:", m.slice(0, 160));   // jamais ce qui a été dit
    return { mode: "non", raison: /neurons|daily free allocation|4006/i.test(m) ? "quota" : "indisponible" };
  } finally {
    clearTimeout(minuterie);
  }
}
